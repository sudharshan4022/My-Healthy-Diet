import React, { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { Send, Sparkles, MessageSquare, Compass, Award, Loader2 } from "lucide-react";
import { UserProfile } from "../types";

interface AICoachChatProps {
  profile: UserProfile;
}

interface Message {
  id: string;
  sender: "user" | "coach";
  text: string;
  timestamp: string;
}

const CHIPS = [
  "How can I boost my protein score today?",
  "Suggest a quick 10-minute home workout.",
  "Is chocolate bad for my daily Health Score?",
  "Give me a 200-calorie healthy snack idea."
];

export default function AICoachChat({ profile }: AICoachChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg_init",
      sender: "coach",
      text: `Hello ${profile.name || "Sudharshan"}! 👋 I am Aria, your AI Health & Diet Coach. Ask me anything about today's diet target, recipes, workout routines, or hydration habits! How can I guide you today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: "user_" + Date.now(),
      sender: "user",
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setUserInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          profile,
        }),
      });

      if (!res.ok) {
        throw new Error();
      }

      const data = await res.json();

      const coachMsg: Message = {
        id: "coach_" + Date.now(),
        sender: "coach",
        text: data.reply || "I am processing that request. Please let me know what else I can help with!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, coachMsg]);
    } catch (err) {
      console.error(err);
      // Fallback response
      const fallbackMsg: Message = {
        id: "coach_err_" + Date.now(),
        sender: "coach",
        text: "I experienced a temporary network disruption. To maintain your protein budget, make sure to drink water and include lean foods in your diet!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-4 md:p-6 shadow-sm flex flex-col h-[600px]" id="ai-coach-chat-box">
      {/* Head */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
        <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-extrabold text-slate-800 text-sm md:text-base">Coach Aria</h3>
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            Online AI Health Advisor
          </span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-200" id="chat-messages-scroll-area">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-3.5 text-xs md:text-sm leading-relaxed ${
                msg.sender === "user"
                  ? "bg-slate-900 text-white rounded-tr-none font-medium"
                  : "bg-slate-50 text-slate-800 border border-slate-100 rounded-tl-none"
              }`}
            >
              <div>{msg.text}</div>
              <span className={`text-[9px] block mt-1.5 ${msg.sender === "user" ? "text-slate-400 text-right" : "text-slate-400"}`}>
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none p-4 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />
              <span className="text-xs font-semibold text-slate-500">Coach Aria is writing...</span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Pre-made Query Chips */}
      {messages.length < 4 && !loading && (
        <div className="my-4">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Frequently Asked Questions:</p>
          <div className="flex flex-wrap gap-2">
            {CHIPS.map((chip, index) => (
              <button
                key={index}
                onClick={() => sendMessage(chip)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/10 text-slate-700 text-[11px] font-semibold rounded-xl transition-all text-left cursor-pointer"
                id={`chat-chip-${index}`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(userInput);
        }}
        className="mt-4 border-t border-slate-100 pt-4 flex gap-2"
      >
        <input
          type="text"
          placeholder="Ask Coach Aria anything about recipes, nutrition, steps, or goals..."
          className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          id="chat-user-message-input"
        />
        <button
          type="submit"
          disabled={!userInput.trim() || loading}
          className="p-3.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-100 disabled:text-slate-400 text-slate-900 rounded-2xl transition-all cursor-pointer"
          id="send-chat-message-btn"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
