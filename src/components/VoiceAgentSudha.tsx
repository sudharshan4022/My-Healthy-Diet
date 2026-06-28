import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  RefreshCw,
  Send,
  User,
  Activity,
  Play,
  Square,
  Smartphone,
  Info,
  HelpCircle
} from "lucide-react";
import { UserProfile, DailyHealthStats } from "../types";

interface VoiceAgentProps {
  profile: UserProfile;
  stats: DailyHealthStats;
}

interface SpeechBubble {
  id: string;
  sender: "user" | "sudha";
  text: string;
  timestamp: string;
}

export default function VoiceAgentSudha({ profile, stats }: VoiceAgentProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [recognition, setRecognition] = useState<any | null>(null);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceSelected, setVoiceSelected] = useState<SpeechSynthesisVoice | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [errorText, setErrorText] = useState<string | null>(null);
  
  const [conversations, setConversations] = useState<SpeechBubble[]>([
    {
      id: "init",
      sender: "sudha",
      text: `Hello ${profile.name || "friend"}! I am Sudha, your Personal AI Voice Companion. 🎙️ Tap the holographic circle below to talk with me! Ask me about your health targets, recipe ideas, or workout plans.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);

  const [textFallback, setTextFallback] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const isRecognitionActiveRef = useRef(false);
  const lastClickTimeRef = useRef(0);

  // Initialize browser speech recognition and speech synthesis voices
  useEffect(() => {
    // 1. Initialize speech recognition
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        isRecognitionActiveRef.current = true;
        setIsListening(true);
        setErrorText(null);
        setTranscript("Listening carefully...");
      };

      rec.onerror = (e: any) => {
        isRecognitionActiveRef.current = false;
        setIsListening(false);
        if (e.error === "not-allowed") {
          setErrorText("Microphone permission denied. Feel free to use the manual chat bar below!");
        } else if (e.error !== "aborted" && e.error !== "no-speech") {
          setErrorText(`Could not capture audio: ${e.error}. Try speaking again.`);
        }
      };

      rec.onend = () => {
        isRecognitionActiveRef.current = false;
        setIsListening(false);
      };

      rec.onresult = (event: any) => {
        const resultText = event.results[0][0].transcript;
        if (resultText) {
          setTranscript("");
          handleUserSpeech(resultText);
        }
      };

      setRecognition(rec);
    } else {
      console.warn("SpeechRecognition is not supported on this browser.");
    }

    // 2. Initialize voices
    const loadVoices = () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
        
        // Try to pick a natural male sounding voice or generic english voice
        const defaultMale = voices.find(
          v => v.lang.startsWith("en") && 
          (v.name.toLowerCase().includes("male") || v.name.toLowerCase().includes("david") || v.name.toLowerCase().includes("google US English"))
        ) || voices.find(v => v.lang.startsWith("en"));
        
        setVoiceSelected(defaultMale || null);
      }
    };

    loadVoices();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, isListening, loading]);

  // Voice output function
  const speakOut = (text: string) => {
    if (isMuted || typeof window === "undefined" || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel(); // cancel current speech
    
    // Clean text of emojis & special characters for cleaner speech output
    const speakableText = text.replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, "");
    
    const utterance = new SpeechSynthesisUtterance(speakableText);
    if (voiceSelected) {
      utterance.voice = voiceSelected;
    }
    
    utterance.onstart = () => {
      setIsSpeaking(true);
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
    };
    
    utterance.onerror = (e) => {
      if (e.error !== "interrupted" && e.error !== "canceled") {
        console.error("Speech Synthesis Error:", e);
      }
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  // Stop current speaking
  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (err) {}
      setIsSpeaking(false);
    }
  };

  // Mic control
  const toggleListening = () => {
    if (!recognition) {
      setErrorText("Speech recognition is not natively supported in this web browser. Please type your message below!");
      return;
    }

    const now = Date.now();
    if (now - lastClickTimeRef.current < 800) {
      console.warn("Ignoring rapid double click on microphone.");
      return;
    }
    lastClickTimeRef.current = now;

    if (isListening || isRecognitionActiveRef.current) {
      isRecognitionActiveRef.current = false;
      setIsListening(false);
      try {
        recognition.stop();
      } catch (err) {
        console.warn("Error calling stop on recognition:", err);
      }
    } else {
      stopSpeaking();
      isRecognitionActiveRef.current = true;
      setIsListening(true);
      try {
        recognition.start();
      } catch (err: any) {
        console.warn("Failed to start SpeechRecognition:", err);
        if (err.name === "InvalidStateError" || String(err).includes("already started")) {
          isRecognitionActiveRef.current = true;
          setIsListening(true);
        } else {
          setErrorText("Could not initiate microphone access. Try again.");
          isRecognitionActiveRef.current = false;
          setIsListening(false);
        }
      }
    }
  };

      // Connect to Gemini Voice Agent back-end
  const handleUserSpeech = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMsg: SpeechBubble = {
      id: "usr_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
      sender: "user",
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setConversations(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/gemini/voice-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          profile,
          stats,
          // Explicitly instruct the AI persona Sudha to provide concise, 3 to 4 line responses for all queries
          promptConstraint: "Ensure response is exactly 3 to 4 lines of proper, structured health guidance."
        })
      });

      if (!res.ok) throw new Error("Voice API response failed");
      const data = await res.json();
      
      const reply = data.reply || "I am currently analyzing your stats. Please tell me more about your workout today.";

      const agentMsg: SpeechBubble = {
        id: "sudh_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
        sender: "sudha",
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };

      setConversations(prev => [...prev, agentMsg]);
      speakOut(reply);
    } catch (err) {
      console.error(err);
      
      // Intelligent fallback offline response with stats awareness (strictly 3 to 4 lines of comprehensive health guidance)
      let fallbackText = `I heard your query regarding "${text}". As your personalized health coach Sudha, I strongly recommend keeping close track of your physical activities today. You have currently completed ${stats.stepsCompleted.toLocaleString()} steps out of your ${stats.stepsGoal.toLocaleString()} steps daily goal. Consistency in physical pacing helps maintain cardiovascular efficiency and metabolic rate. Let's work together to complete your remaining steps before the day ends!`;
      
      if (text.toLowerCase().includes("water") || text.toLowerCase().includes("drink")) {
        fallbackText = `You have logged ${stats.waterConsumed.toFixed(2)} litres of water today out of your ${stats.waterGoal} litres hydration target. Drinking clean, pure water is highly beneficial for cell renewal, healthy kidney filtration, and sustained cognitive focus. I encourage you to keep a dedicated water flask nearby to sip regularly throughout your waking hours. Staying hydrated ensures your metabolic rate remains optimal and prevents mid-day energy dips.`;
      } else if (text.toLowerCase().includes("workout") || text.toLowerCase().includes("exercise") || text.toLowerCase().includes("steps")) {
        fallbackText = `According to your active trackers, you have completed ${stats.stepsCompleted.toLocaleString()} steps and logged ${stats.exerciseMinutes} minutes of training. Engaging in consistent exercise stimulates muscle preservation, improves aerobic capacity, and releases beneficial endorphins. Keep up this wonderful athletic momentum to hit your daily movement goals and burn off any extra sugars. Let's finish today strong and keep our physical recovery high!`;
      }

      const fallbackMsg: SpeechBubble = {
        id: "sudh_err_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
        sender: "sudha",
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setConversations(prev => [...prev, fallbackMsg]);
      speakOut(fallbackText);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden shadow-xl min-h-[600px] flex flex-col justify-between text-white" id="sudha-voice-agent-panel">
      {/* Visual background lights */}
      <div className="absolute -top-20 -left-20 w-44 h-44 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-44 h-44 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header section */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 relative z-10" id="voice-agent-header">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400">
            <Mic className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="font-extrabold text-white text-sm md:text-base">Sudha AI</h3>
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
              <span className={`w-2 h-2 rounded-full bg-emerald-500 ${isListening || isSpeaking ? "animate-ping" : ""}`} />
              Interactive Voice AI Agent
            </span>
          </div>
        </div>

        {/* Sound settings & Voice Selector */}
        <div className="flex items-center gap-2">
          {availableVoices.length > 0 && (
            <select
              value={voiceSelected?.name || ""}
              onChange={(e) => {
                const voice = availableVoices.find(v => v.name === e.target.value);
                if (voice) setVoiceSelected(voice);
              }}
              className="bg-slate-900 text-[10px] text-slate-300 font-bold border border-slate-800 rounded-lg p-1 max-w-[120px] focus:outline-none"
              title="Change Voice Accent"
            >
              {availableVoices
                .filter(v => v.lang.startsWith("en") || v.lang.startsWith("hi"))
                .map((v, idx) => (
                  <option key={`${v.name}-${v.lang}-${idx}`} value={v.name}>
                    {v.name.substring(0, 15)}...
                  </option>
                ))}
            </select>
          )}

          <button
            onClick={() => {
              const muted = !isMuted;
              setIsMuted(muted);
              if (muted) stopSpeaking();
            }}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              isMuted 
                ? "border-red-500 bg-red-500/10 text-red-400" 
                : "border-slate-800 bg-slate-900/40 text-slate-400 hover:text-white"
            }`}
            title={isMuted ? "Unmute Voice agent" : "Mute Voice agent"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Holographic Voice Core Circle (Visualizer) */}
      <div className="flex flex-col items-center justify-center py-6 relative z-10" id="holographic-voice-core">
        <div className="relative w-44 h-44 flex items-center justify-center">
          
          {/* Layer 1 Pulsing aura */}
          <motion.div
            animate={{
              scale: isListening ? [1, 1.25, 1] : isSpeaking ? [1, 1.15, 1] : 1,
              opacity: isListening ? [0.15, 0.4, 0.15] : isSpeaking ? [0.15, 0.3, 0.15] : 0.08
            }}
            transition={{
              repeat: Infinity,
              duration: isListening ? 1.5 : 2.5,
              ease: "easeInOut"
            }}
            className="absolute inset-0 bg-emerald-500 rounded-full blur-2xl"
          />

          {/* Layer 2 Pulsing aura */}
          <motion.div
            animate={{
              scale: isListening ? [1.1, 1.4, 1.1] : isSpeaking ? [1.05, 1.25, 1.05] : 1,
              opacity: isListening ? [0.08, 0.25, 0.08] : isSpeaking ? [0.08, 0.2, 0.08] : 0.03
            }}
            transition={{
              repeat: Infinity,
              duration: isListening ? 1.2 : 2.0,
              ease: "easeInOut"
            }}
            className="absolute inset-0 bg-blue-500 rounded-full blur-3xl"
          />

          {/* Active rotating holographic borders */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: isListening ? 4 : 12, ease: "linear" }}
            className={`absolute inset-2 border-2 border-dashed rounded-full pointer-events-none ${
              isListening ? "border-emerald-400" : isSpeaking ? "border-blue-400" : "border-slate-800"
            }`}
          />

          {/* Inner holographic touch control button */}
          <button
            onClick={toggleListening}
            className={`absolute w-32 h-32 rounded-full border flex flex-col items-center justify-center transition-all duration-300 shadow-xl cursor-pointer ${
              isListening
                ? "bg-emerald-500 border-emerald-400 text-slate-950 scale-105 shadow-emerald-500/20"
                : isSpeaking
                ? "bg-blue-600/35 border-blue-400 text-white shadow-blue-500/10"
                : "bg-slate-900/90 hover:bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white"
            }`}
            id="tap-voice-sphere-btn"
          >
            <div className="relative">
              {isListening ? (
                <div className="absolute inset-0 rounded-full bg-slate-950 animate-ping opacity-25" />
              ) : null}
              {isListening ? (
                <Mic className="w-10 h-10 animate-bounce" />
              ) : isSpeaking ? (
                <Volume2 className="w-10 h-10 animate-pulse text-blue-300" />
              ) : (
                <Mic className="w-10 h-10 text-emerald-400" />
              )}
            </div>
            
            <span className="text-[9px] font-black uppercase tracking-widest mt-2">
              {isListening ? "Listening" : isSpeaking ? "Speaking" : "Tap to Speak"}
            </span>
          </button>
        </div>

        {/* Dynamic State Transcript Label */}
        <p className="text-center text-xs font-bold font-mono tracking-wide mt-5 text-slate-300 h-5">
          {isListening && "🎙️ Speak clearly now..."}
          {isSpeaking && "🔊 Sudha is speaking..."}
          {loading && "⚡ Generating Sudha's advice..."}
          {!isListening && !isSpeaking && !loading && "✨ Waiting for your voice trigger..."}
        </p>
      </div>

      {/* Dynamic Alerts */}
      {errorText && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-300 text-[11px] font-semibold rounded-xl flex items-center gap-2 relative z-10" id="voice-agent-error">
          <Info className="w-4.5 h-4.5 text-red-400 shrink-0" />
          <span>{errorText}</span>
        </div>
      )}

      {/* Real-time Transcription Stream bubbles */}
      <div className="flex-1 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 overflow-y-auto space-y-4 max-h-[220px] scrollbar-thin relative z-10" id="voice-bubbles-history">
        <div className="absolute top-2 left-2 flex items-center gap-1 bg-slate-950/80 px-2 py-0.5 border border-slate-800 rounded-md">
          <Activity className="w-3 h-3 text-emerald-400" />
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Aura Stream</span>
        </div>
        
        <div className="pt-4 space-y-3">
          {conversations.map((bubble) => (
            <div
              key={bubble.id}
              className={`flex ${bubble.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] p-3 rounded-2xl text-xs md:text-sm leading-relaxed ${
                  bubble.sender === "user"
                    ? "bg-slate-800 text-white rounded-tr-none font-semibold"
                    : "bg-emerald-950/40 border border-emerald-900/30 text-emerald-100 rounded-tl-none font-medium"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold text-slate-400">
                  {bubble.sender === "user" ? (
                    <>
                      <User className="w-3 h-3 text-emerald-400" />
                      <span>You</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 text-indigo-400" />
                      <span>Sudha (Voice AI)</span>
                    </>
                  )}
                </div>
                <p>{bubble.text}</p>
                {bubble.sender === "sudha" && !isSpeaking && !isMuted && (
                  <button
                    onClick={() => speakOut(bubble.text)}
                    className="mt-1.5 text-[9px] font-extrabold text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5 uppercase cursor-pointer"
                  >
                    <Play className="w-2.5 h-2.5" /> Speak out loud
                  </button>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-emerald-950/20 border border-emerald-900/20 rounded-2xl rounded-tl-none p-3.5 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 text-emerald-500 animate-spin" />
                <span className="text-xs font-bold text-emerald-400 animate-pulse">Sudha is analyzing...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* MANUAL INPUT FALLBACK BAR - 100% Reliable backup */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!textFallback.trim()) return;
          const msg = textFallback;
          setTextFallback("");
          handleUserSpeech(msg);
        }}
        className="flex gap-2 relative z-10 border-t border-slate-900 pt-3"
        id="voice-agent-fallback-form"
      >
        <input
          type="text"
          placeholder="Speak or type a message for Sudha..."
          className="flex-1 px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs md:text-sm text-white focus:outline-none focus:border-emerald-500 placeholder-slate-600 font-semibold"
          value={textFallback}
          onChange={(e) => setTextFallback(e.target.value)}
          id="voice-text-fallback-input"
        />
        <button
          type="submit"
          disabled={!textFallback.trim() || loading}
          className="p-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 text-slate-950 rounded-xl transition-all cursor-pointer flex items-center justify-center"
          id="voice-send-fallback-btn"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Suggested prompts helper chips */}
      <div className="text-center pt-2 border-t border-slate-900 relative z-10">
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Try saying:</span>
        <div className="flex flex-wrap justify-center gap-1.5">
          <button
            onClick={() => handleUserSpeech("Check my steps completed today.")}
            className="px-2.5 py-1 bg-slate-900 border border-slate-850 hover:border-emerald-500/40 text-[10px] font-bold text-slate-400 hover:text-white rounded-lg transition-all cursor-pointer"
          >
            "Check my steps completed today."
          </button>
          <button
            onClick={() => handleUserSpeech("Give me advice on improving my daily health score.")}
            className="px-2.5 py-1 bg-slate-900 border border-slate-850 hover:border-emerald-500/40 text-[10px] font-bold text-slate-400 hover:text-white rounded-lg transition-all cursor-pointer"
          >
            "How to improve my health score?"
          </button>
          <button
            onClick={() => handleUserSpeech("Suggest a 200 calorie vegetarian snack.")}
            className="px-2.5 py-1 bg-slate-900 border border-slate-850 hover:border-emerald-500/40 text-[10px] font-bold text-slate-400 hover:text-white rounded-lg transition-all cursor-pointer"
          >
            "Suggest a 200-calorie snack."
          </button>
        </div>
      </div>
    </div>
  );
}
