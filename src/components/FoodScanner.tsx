import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Camera, Sparkles, Upload, FileText, Check, Plus, AlertCircle, RefreshCw, Volume2, Video, AlertTriangle } from "lucide-react";
import { DailyHealthStats, LoggedMeal } from "../types";
import { FOOD_DATABASE, ExtendedFoodItem } from "./FoodDatabase";

// High-resolution royalty-free unsplash food URLs that represent popular items
const PRESET_MEALS = [
  {
    name: "Chicken Biryani",
    desc: "Aromatic basmati rice with marinated chicken",
    img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&auto=format&fit=crop&q=60",
    suggestedCalories: 680,
  },
  {
    name: "Idli Sambar",
    desc: "Steamed fermented rice cakes with spiced lentil chowder",
    img: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&auto=format&fit=crop&q=60",
    suggestedCalories: 320,
  },
  {
    name: "Greek Avocado Salad",
    desc: "Fresh tomatoes, cucumbers, avocado, olives, and feta cheese",
    img: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&auto=format&fit=crop&q=60",
    suggestedCalories: 380,
  },
  {
    name: "Pepperoni & Cheese Pizza",
    desc: "Classic wheat crust pizza with mozzarella & pepperoni slices",
    img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=60",
    suggestedCalories: 790,
  },
  {
    name: "Masala Chai (Indian Tea)",
    desc: "Traditional brewed tea with spices, milk, and sugar",
    img: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&auto=format&fit=crop&q=60",
    suggestedCalories: 90,
  },
  {
    name: "Filter Coffee with Milk",
    desc: "Aromatic South Indian chicory filter coffee with warm milk",
    img: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&auto=format&fit=crop&q=60",
    suggestedCalories: 110,
  },
  {
    name: "Double Chocolate Muffin",
    desc: "Rich sweet oven-baked muffin with dark cocoa chips",
    img: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&auto=format&fit=crop&q=60",
    suggestedCalories: 450,
  },
];

interface FoodScannerProps {
  stats: DailyHealthStats;
  onUpdateStats: (newStats: DailyHealthStats) => void;
  onAddMealLog: (meal: LoggedMeal) => void;
}

export default function FoodScanner({ stats, onUpdateStats, onAddMealLog }: FoodScannerProps) {
  const [activeTab, setActiveTab] = useState<"camera" | "preset" | "upload" | "text">("camera");
  const [selectedPreset, setSelectedPreset] = useState<typeof PRESET_MEALS[0] | null>(null);
  const [inputText, setInputText] = useState("");
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [mealSession, setMealSession] = useState<"Breakfast" | "Lunch" | "Dinner" | "Snack">("Lunch");
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);

  // States for dynamic food quantity & calorie calculator
  const [servingMultiplier, setServingMultiplier] = useState<number>(1.0);
  const [calcMode, setCalcMode] = useState<"multiplier" | "grams">("multiplier");
  const [baseGrams, setBaseGrams] = useState<number>(150);
  const [customGrams, setCustomGrams] = useState<number>(150);

  useEffect(() => {
    if (analysisResult) {
      setServingMultiplier(1.0);
      setCalcMode("multiplier");
      setBaseGrams(150);
      setCustomGrams(150);
    }
  }, [analysisResult]);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Initialize and stop device webcam stream for live direct scanning
  const startCamera = async () => {
    setErrorMsg(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        setVideoStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } else {
        setErrorMsg("Webcam API is not supported in this environment.");
      }
    } catch (err: any) {
      console.warn("Webcam access failed:", err);
      // Fallback message, we don't block the UI
    }
  };

  const stopCamera = () => {
    if (videoStream) {
      try {
        videoStream.getTracks().forEach((track) => track.stop());
      } catch (e) {}
      setVideoStream(null);
    }
  };

  useEffect(() => {
    if (activeTab === "camera") {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [activeTab]);

  // Handle local image file upload and convert to base64, then trigger instant scan
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg("Image size exceeds 8MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setUploadedBase64(base64);
      setSelectedPreset(null);
      setErrorMsg(null);
      // Directly scan without extra clicks!
      runAIAnalysisDirect({ base64 });
    };
    reader.onerror = () => {
      setErrorMsg("Failed to read image file.");
    };
    reader.readAsDataURL(file);
  };

  // Convert preset image to base64 if needed, and instantly run analysis
  const selectPresetMeal = (preset: typeof PRESET_MEALS[0]) => {
    setSelectedPreset(preset);
    setUploadedBase64(null);
    setInputText("");
    setErrorMsg(null);
    // Directly scan without extra clicks!
    runAIAnalysisDirect({ preset });
  };

  // Capture frame from live video stream and instantly run analysis
  const captureWebcamAndScan = () => {
    if (!videoRef.current) {
      setErrorMsg("Video stream is not ready yet.");
      return;
    }
    try {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL("image/jpeg");
        setUploadedBase64(base64);
        setSelectedPreset(null);
        setErrorMsg(null);
        // Directly scan without extra clicks!
        runAIAnalysisDirect({ base64 });
      } else {
        throw new Error("Could not initialize 2D canvas context.");
      }
    } catch (err: any) {
      console.error("Capture failed:", err);
      setErrorMsg("Failed to capture picture from webcam feed.");
    }
  };

  // Direct scan runner with built-in voice read-out for identified food and calories
  const runAIAnalysisDirect = async (options: {
    base64?: string;
    preset?: typeof PRESET_MEALS[0];
    text?: string;
  }) => {
    setAnalyzing(true);
    setErrorMsg(null);
    setAnalysisResult(null);

    try {
      let body: any = { mealType: mealSession };

      const activeBase64 = options.base64 || uploadedBase64;
      const activePreset = options.preset || selectedPreset;
      const activeText = options.text !== undefined ? options.text : inputText;

      if (activeBase64 && activeBase64 !== "MOCK_UPLOAD") {
        const parts = activeBase64.split(",");
        const mimeType = parts[0].match(/:(.*?);/)?.[1] || "image/jpeg";
        const base64Data = parts[1];
        body.image = { base64: base64Data, mimeType };
      } else if (activePreset) {
        body.foodText = `${activePreset.name} - ${activePreset.desc}. Approximate total calories: ${activePreset.suggestedCalories} kcal`;
      } else if (activeText && activeText.trim()) {
        body.foodText = activeText.trim();
      } else {
        throw new Error("No food source available for instant scanning.");
      }

      const res = await fetch("/api/gemini/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Analysis failed.");
      }

      const data = await res.json();

      // Auto-cross reference with Food Database to detect matched items and warning info
      const matchedDbItem = FOOD_DATABASE.find((item) => {
        const itemLower = item.name.toLowerCase();
        const scannedLower = data.foodName.toLowerCase();
        return scannedLower.includes(itemLower) || itemLower.includes(scannedLower) ||
          itemLower.split(" ").some(word => word.length > 3 && scannedLower.includes(word));
      });

      if (matchedDbItem) {
        if (matchedDbItem.isJunk) {
          data.isJunk = true;
          data.warning = matchedDbItem.warning;
          data.alternative = matchedDbItem.alternative;
          data.alternativeCalories = matchedDbItem.alternativeCalories;
          
          let warningBullets: string[] = [];
          if (matchedDbItem.fat > 15 || matchedDbItem.name.toLowerCase().includes("burger") || matchedDbItem.name.toLowerCase().includes("chicken") || matchedDbItem.name.toLowerCase().includes("pizza")) {
            warningBullets.push("⚠️ High Saturated & Trans Fats: Contributes to arterial plaque formation and increases cardiovascular risks.");
          }
          if (matchedDbItem.name.toLowerCase().includes("chips") || matchedDbItem.name.toLowerCase().includes("fries") || matchedDbItem.name.toLowerCase().includes("samosa") || matchedDbItem.name.toLowerCase().includes("pizza")) {
            warningBullets.push("🧂 Excessive Sodium Load: Elevates blood pressure, increases kidney strain, and causes water retention.");
          }
          if (matchedDbItem.sugar > 20 || matchedDbItem.name.toLowerCase().includes("cola") || matchedDbItem.name.toLowerCase().includes("drink") || matchedDbItem.name.toLowerCase().includes("donut") || matchedDbItem.name.toLowerCase().includes("muffin")) {
            warningBullets.push("🧪 Artificial Additives & Sweeteners: Loaded with synthetic chemical coloring, emulsifiers, or high-fructose corn syrups triggering severe insulin spikes.");
          }
          
          data.alert = matchedDbItem.warning + (warningBullets.length > 0 ? "\n\nSpecific Metabolic Risk Factors Found:\n" + warningBullets.join("\n") : "");
        }
      } else {
        // Keyword-based fallback database matching for other processed/junk food items
        const lowerName = data.foodName.toLowerCase();
        const isPizza = lowerName.includes("pizza");
        const isBurger = lowerName.includes("burger");
        const isFries = lowerName.includes("fries") || lowerName.includes("chips") || lowerName.includes("crisps");
        const isSweet = /donut|muffin|cake|chocolate|cookie|candy|sweets|jamun/i.test(lowerName);
        const isSoda = /cola|soda|soft drink|energy drink|red bull/i.test(lowerName);
        
        if (isPizza || isBurger || isFries || isSweet || isSoda) {
          data.isJunk = true;
          let warningText = "This is a highly processed meal option linked to elevated metabolic inflammation. ";
          let warningBullets: string[] = [];
          
          if (isBurger || isPizza) {
            warningText += "Contains combinations of refined flour and industrial trans fats.";
            warningBullets.push("⚠️ High Saturated Fats: Linked to vascular inflammation and systemic cellular resistance.");
            warningBullets.push("🧂 High Sodium: Promotes systemic water weight and arterial strain.");
          } else if (isFries) {
            warningText += "High-temperature deep-fried in inflammatory seed oils.";
            warningBullets.push("⚠️ Trans-Fats & Peroxides: Fried starches absorb oxidized seed oils that damage gut health.");
            warningBullets.push("🧂 Severe Sodium Spike: Exceeds 25% of your daily safe recommended intake per portion.");
          } else if (isSweet) {
            warningText += "Refined starches combined with concentrated simple sugars.";
            warningBullets.push("🧪 Processed Additives & Sugars: Deprives the brain of stable glucose levels, leading to instant fatigue.");
          } else if (isSoda) {
            warningText += "Carbonated sugar-water containing high acid buffers.";
            warningBullets.push("🧪 Chemical Additives & Acids: Contains phosphoric acid or synthetic sweeteners disrupting healthy teeth and microbiome flora.");
          }
          
          data.alert = warningText + (warningBullets.length > 0 ? "\n\nSpecific Metabolic Risk Factors Found:\n" + warningBullets.join("\n") : "");
        }
      }

      setAnalysisResult(data);

      // Directly speak calories out loud as requested: "you should identify and u should tell the calarios about scanned food"
      if (speechEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel(); // Cancel any ongoing speech
          const infoToSpeak = `I identified: ${data.foodName}. It has approximately ${data.calories} calories. The dietary health score is ${data.healthScore} out of 100. ${data.suggestions || ""}`;
          const utterance = new SpeechSynthesisUtterance(infoToSpeak);
          utterance.rate = 1.05;
          utterance.pitch = 1.0;
          window.speechSynthesis.speak(utterance);
        } catch (speechErr) {
          console.warn("Speech synthesis failed:", speechErr);
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong during Gemini scanning.");
    } finally {
      setAnalyzing(false);
    }
  };

  // Fallback for form clicks
  const runAIAnalysis = () => {
    runAIAnalysisDirect({});
  };

  // Log the analyzed item to Dashboard
  const handleLogAnalyzedFood = (logAlternative: boolean = false) => {
    if (!analysisResult) return;

    const { 
      foodName, 
      calories, 
      protein, 
      fat, 
      carbs, 
      sugar, 
      isJunk, 
      alert: healthAlert, 
      alternative, 
      alternativeCalories 
    } = analysisResult;

    const formatMultiplierLabel = (m: number) => {
      if (calcMode === "grams") {
        return ` (${customGrams}g)`;
      }
      return m !== 1.0 ? ` (${m}x portion)` : "";
    };

    const finalFoodName = (logAlternative && alternative ? alternative : foodName) + formatMultiplierLabel(servingMultiplier);
    const baseCalories = logAlternative && alternativeCalories ? Number(alternativeCalories) : (Number(calories) || 0);
    const finalCalories = Math.round(baseCalories * servingMultiplier);
    const finalIsJunk = logAlternative ? false : (isJunk || /pizza|burger|fries|cola|donut|muffin|cake|chocolate|crisps|junk|soda/i.test(foodName));

    // Scale macros logically based on servingMultiplier
    const scaling = (logAlternative && alternativeCalories ? Number(alternativeCalories) / (Number(calories) || 1) : 1) * servingMultiplier;
    const finalProtein = Math.round((Number(protein) || 0) * scaling);
    const finalCarbs = Math.round((Number(carbs) || 0) * scaling * (logAlternative ? 0.5 : 1));
    const finalFat = Math.round((Number(fat) || 0) * scaling * (logAlternative ? 0.3 : 1));
    const finalSugar = Math.round((logAlternative ? 1 : (Number(sugar) || 0)) * servingMultiplier);

    // Log individual meal
    const newMeal: LoggedMeal = {
      id: "meal_" + Date.now(),
      mealType: mealSession,
      name: finalFoodName,
      calories: finalCalories,
      protein: finalProtein,
      fat: finalFat,
      carbs: finalCarbs,
      sugar: finalSugar,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    onAddMealLog(newMeal);

    const updatedJunkFoods = finalIsJunk ? [...stats.junkFoods, finalFoodName] : stats.junkFoods;

    // Update Daily Statistics
    const updatedStats: DailyHealthStats = {
      ...stats,
      caloriesConsumed: stats.caloriesConsumed + newMeal.calories,
      proteinConsumed: stats.proteinConsumed + newMeal.protein,
      carbsConsumed: stats.carbsConsumed + newMeal.carbs,
      fatsConsumed: stats.fatsConsumed + newMeal.fat,
      sugarConsumed: stats.sugarConsumed + newMeal.sugar,
      junkFoods: updatedJunkFoods,
    };

    // Calculate score
    let scoreMultiplier = 100;
    const calDiff = Math.abs(updatedStats.caloriesConsumed - updatedStats.caloriesGoal);
    if (calDiff > 250) scoreMultiplier -= Math.round((calDiff - 250) / 25);
    if (updatedStats.sugarConsumed > updatedStats.sugarGoal) scoreMultiplier -= Math.round((updatedStats.sugarConsumed - updatedStats.sugarGoal) * 2.2);
    if (updatedStats.proteinConsumed < updatedStats.proteinGoal * 0.8) scoreMultiplier -= 10;
    if (updatedStats.junkFoods.length > 0) scoreMultiplier -= (updatedStats.junkFoods.length * 4);

    updatedStats.score = Math.max(35, Math.min(100, scoreMultiplier));

    onUpdateStats(updatedStats);

    // Reset scanner
    setAnalysisResult(null);
    setUploadedBase64(null);
    setSelectedPreset(null);
    setInputText("");
    
    if (finalIsJunk) {
      window.alert(`Successfully logged "${finalFoodName}" to your ${mealSession} logs. Saturated fat/sugar penalties have been subtracted from your Wellness Index! Consider trying healthy alternatives.`);
    } else {
      window.alert(`Successfully logged clean "${finalFoodName}" to your ${mealSession} logs! This is an excellent choice for keeping your metabolic biometrics stable.`);
    }
  };

  return (
    <div className="space-y-6" id="food-scanner-wrapper">
      <div className="text-center max-w-xl mx-auto mb-8">
        <span className="px-3 py-1 text-xs font-bold bg-emerald-100 text-emerald-800 rounded-full">
          ✨ Live Gemini 3.5 AI Vision
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight mt-3">
          AI Food Scanner & Analyzer
        </h2>
        <p className="text-slate-500 mt-1.5 text-sm">
          Snap a meal, upload a plate picture, or choose a culinary preset. Our server-side Gemini scanner will instantly dissect calorie budgets & micro-fats.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Photo Source Selection */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            
            {/* Voice announcement configuration */}
            <div className="flex items-center justify-between mb-5 bg-emerald-50/50 border border-emerald-100/50 rounded-2xl p-3.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-emerald-100 rounded-lg">
                  <Volume2 className="w-4 h-4 text-emerald-700" />
                </div>
                <div>
                  <span className="text-xs font-black text-slate-800 block">Calorie Voice Announcer</span>
                  <span className="text-[10px] text-slate-500 font-medium">Reads identified calories out loud</span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={speechEnabled}
                  onChange={(e) => setSpeechEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            <h3 className="font-bold text-slate-800 text-base mb-3">Instant Scan Options</h3>

            {/* Selection tab */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 bg-slate-50 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => { setActiveTab("camera"); setSelectedPreset(null); setUploadedBase64(null); setInputText(""); }}
                className={`py-2 px-1 text-[11px] font-bold rounded-xl transition-all cursor-pointer ${
                  activeTab === "camera" ? "bg-white text-slate-800 shadow-xs border border-slate-200" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                📷 Live Webcam
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab("preset"); setSelectedPreset(PRESET_MEALS[0]); setUploadedBase64(null); setInputText(""); }}
                className={`py-2 px-1 text-[11px] font-bold rounded-xl transition-all cursor-pointer ${
                  activeTab === "preset" ? "bg-white text-slate-800 shadow-xs border border-slate-200" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                🍱 Food Presets
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab("upload"); setUploadedBase64("MOCK_UPLOAD"); setSelectedPreset(null); setInputText(""); }}
                className={`py-2 px-1 text-[11px] font-bold rounded-xl transition-all cursor-pointer ${
                  activeTab === "upload" ? "bg-white text-slate-800 shadow-xs border border-slate-200" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                📤 Upload Photo
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab("text"); setInputText("A double cheese burger with fries and diet coke"); setSelectedPreset(null); setUploadedBase64(null); }}
                className={`py-2 px-1 text-[11px] font-bold rounded-xl transition-all cursor-pointer ${
                  activeTab === "text" ? "bg-white text-slate-800 shadow-xs border border-slate-200" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                ✍️ Write Text
              </button>
            </div>

            {/* Live Camera Tab Panel */}
            {activeTab === "camera" && (
              <div className="space-y-4">
                <div className="relative rounded-3xl overflow-hidden border border-slate-200 bg-slate-950 aspect-video max-h-80 flex items-center justify-center shadow-inner">
                  {videoStream ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-6 text-center text-slate-400 space-y-3">
                      <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center mx-auto border border-slate-800">
                        <Video className="w-6 h-6 text-emerald-400 animate-pulse" />
                      </div>
                      <p className="text-xs font-bold text-white">Initializing Camera Stream...</p>
                      <p className="text-[10px] text-slate-500 max-w-xs mx-auto">
                        Please grant camera permissions when prompted. The AI will directly capture and analyze your meal in 1-click.
                      </p>
                    </div>
                  )}
                  {videoStream && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                      <button
                        type="button"
                        onClick={captureWebcamAndScan}
                        disabled={analyzing}
                        className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-400 text-slate-950 font-black text-xs rounded-full shadow-lg flex items-center gap-2 transition-all cursor-pointer uppercase tracking-wider"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Instant Capture & Scan</span>
                      </button>
                    </div>
                  )}
                </div>
                {uploadedBase64 && uploadedBase64 !== "MOCK_UPLOAD" && (
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-3">
                    <img
                      src={uploadedBase64}
                      alt="Last Captured Plate"
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 bg-white"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-700">Captured Snapshot</p>
                      <p className="text-[10px] text-slate-400">Directly uploaded to Gemini server-side agent</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Presets Tab Panel */}
            {activeTab === "preset" && (
              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                  Tap any preset meal below to scan and analyze instantly:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="preset-meals-scroller">
                  {PRESET_MEALS.map((meal, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => selectPresetMeal(meal)}
                      className={`flex gap-3 text-left p-2.5 rounded-2xl border transition-all cursor-pointer ${
                        selectedPreset?.name === meal.name
                          ? "border-emerald-500 bg-emerald-50/20 ring-2 ring-emerald-500/10"
                          : "border-slate-100 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <img
                        referrerPolicy="no-referrer"
                        src={meal.img}
                        alt={meal.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-800 truncate">{meal.name}</div>
                        <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5 leading-tight">{meal.desc}</div>
                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md mt-1.5 inline-block border border-emerald-100">
                          ~{meal.suggestedCalories} kcal • Tap to scan
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Photo Tab Panel */}
            {activeTab === "upload" && (
              <div className="space-y-4">
                {!uploadedBase64 || uploadedBase64 === "MOCK_UPLOAD" ? (
                  <label className="border-2 border-dashed border-slate-200 rounded-3xl p-10 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/10 transition-all">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageFileChange}
                      id="upload-image-file-input"
                    />
                    <Upload className="w-10 h-10 text-slate-400 mb-3" />
                    <span className="font-bold text-slate-700 text-sm">Upload Food Photo</span>
                    <span className="text-xs text-slate-400 mt-1 max-w-xs text-center">
                      Choosing a photo will directly trigger AI calorie dissection automatically
                    </span>
                  </label>
                ) : (
                  <div className="relative rounded-2xl overflow-hidden border border-slate-100 shadow-sm max-h-64 flex justify-center bg-slate-50">
                    <img
                      referrerPolicy="no-referrer"
                      src={uploadedBase64}
                      alt="Uploaded Food preview"
                      className="h-64 object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setUploadedBase64("MOCK_UPLOAD")}
                      className="absolute top-3 right-3 bg-slate-950/70 hover:bg-slate-950 text-white p-2 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      Remove Photo
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Text Description Tab Panel */}
            {activeTab === "text" && (
              <div className="space-y-4">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide">
                  Describe what you consumed:
                </label>
                <div className="relative">
                  <FileText className="absolute left-3.5 top-3.5 text-slate-400 w-5 h-5" />
                  <textarea
                    required
                    placeholder="e.g. I had two stuffed wheat chapatis with vegetable curry and 100g curd for dinner."
                    rows={4}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    value={inputText}
                    onChange={(e) => { setInputText(e.target.value); setSelectedPreset(null); setUploadedBase64(null); }}
                    id="manual-food-description-input"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => runAIAnalysisDirect({ text: inputText })}
                  disabled={analyzing || !inputText.trim()}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shadow-sm uppercase tracking-wider"
                >
                  Analyze Written Description Directly
                </button>
              </div>
            )}

            {/* Meal Session Selector & Secondary Scan Trigger */}
            <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Eating Session:
                </label>
                <div className="flex gap-1.5 mt-2">
                  {["Breakfast", "Lunch", "Dinner", "Snack"].map((sess) => (
                    <button
                      key={sess}
                      type="button"
                      onClick={() => setMealSession(sess as any)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        mealSession === sess
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                      }`}
                    >
                      {sess}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={runAIAnalysis}
                disabled={analyzing}
                className="w-full sm:w-auto px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold rounded-2xl transition-all shadow-md shadow-emerald-600/10 hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer shrink-0"
                id="trigger-ai-analysis-btn"
              >
                {analyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Dissecting Plate...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Analyze with Gemini</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: AI Results Display */}
        <div className="lg:col-span-5">
          {analyzing && (
            <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm text-center py-20 flex flex-col items-center justify-center h-full">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4 animate-bounce">
                <Sparkles className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-slate-800 text-base">Gemini is scanning your plate...</h4>
              <p className="text-slate-400 text-xs mt-2 max-w-xs mx-auto leading-relaxed">
                Aria is parsing nutritional libraries server-side to calculate single-serving protein splits and glycemic loads. Please wait.
              </p>
            </div>
          )}

          {!analyzing && !analysisResult && (
            <div className="bg-slate-50 border border-slate-100 border-dashed rounded-3xl p-8 shadow-inner text-center py-20 flex flex-col items-center justify-center h-full">
              <Camera className="w-12 h-12 text-slate-300 mb-3" />
              <h4 className="font-bold text-slate-500 text-sm">Waiting for Meal Input</h4>
              <p className="text-slate-400 text-xs mt-1.5 max-w-xs mx-auto">
                Once scanned, detailed calorie, sugar, and macro breakdown along with personalized tips will unlock here.
              </p>
            </div>
          )}

          {!analyzing && errorMsg && (
            <div className="bg-red-50 border border-red-100 rounded-3xl p-6 text-center h-full flex flex-col items-center justify-center">
              <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
              <h4 className="font-bold text-red-800 text-sm">Scan Encountered An Error</h4>
              <p className="text-red-600 text-xs mt-1.5 max-w-xs mx-auto">
                {errorMsg}
              </p>
              <button
                onClick={runAIAnalysis}
                className="mt-4 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 cursor-pointer"
              >
                Retry Analysis
              </button>
            </div>
          )}

          {/* Analysis Complete Output */}
          {!analyzing && analysisResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5 h-full flex flex-col justify-between"
              id="ai-analysis-result-box"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full uppercase">
                      Gemini Dissect Complete
                    </span>
                    <h3 className="font-extrabold text-slate-800 text-xl tracking-tight mt-1">
                      {analysisResult.foodName}
                    </h3>
                  </div>
                  <div className="text-center">
                    <span className="text-2xl font-black text-emerald-600 block leading-none">
                      {analysisResult.healthScore}%
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Health Score</span>
                  </div>
                </div>

                {/* Dynamic Quantity & Calorie Calculator Section */}
                <div className="mt-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                      ⚖️ Quantity & Calorie Calculator
                    </span>
                    <div className="flex gap-1 bg-slate-200/60 p-0.5 rounded-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setCalcMode("multiplier");
                          setServingMultiplier(1.0);
                        }}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                          calcMode === "multiplier" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
                        }`}
                      >
                        Portion Scale
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCalcMode("grams");
                          setBaseGrams(150);
                          setCustomGrams(150);
                          setServingMultiplier(1.0);
                        }}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                          calcMode === "grams" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
                        }`}
                      >
                        Gram Weight
                      </button>
                    </div>
                  </div>

                  {calcMode === "multiplier" ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                        <span>Portion Multiplier</span>
                        <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md font-extrabold">
                          {servingMultiplier.toFixed(2)}x
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.25"
                        max="3.0"
                        step="0.05"
                        value={servingMultiplier}
                        onChange={(e) => setServingMultiplier(parseFloat(e.target.value))}
                        className="w-full accent-emerald-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                      />
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          { label: "½ Portion", val: 0.5 },
                          { label: "1 Portion", val: 1.0 },
                          { label: "1.5 Port", val: 1.5 },
                          { label: "Double", val: 2.0 },
                        ].map((p) => (
                          <button
                            key={p.val}
                            type="button"
                            onClick={() => setServingMultiplier(p.val)}
                            className={`py-1 text-[10px] font-extrabold rounded-lg border transition-all cursor-pointer ${
                              Math.abs(servingMultiplier - p.val) < 0.01
                                ? "bg-emerald-500 text-slate-900 border-emerald-500"
                                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                            Standard Portion (g)
                          </label>
                          <input
                            type="number"
                            min="10"
                            max="1000"
                            value={baseGrams}
                            onChange={(e) => {
                              const v = Math.max(1, parseInt(e.target.value) || 0);
                              setBaseGrams(v);
                              setServingMultiplier(customGrams / v);
                            }}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                            My Quantity (g)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="3000"
                            value={customGrams}
                            onChange={(e) => {
                              const v = Math.max(0, parseInt(e.target.value) || 0);
                              setCustomGrams(v);
                              setServingMultiplier(v / baseGrams);
                            }}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-400 leading-tight font-medium">
                        Based on <span className="font-bold text-slate-500">{customGrams}g / {baseGrams}g</span>, portion multiplier calculated to <span className="font-extrabold text-emerald-600">{servingMultiplier.toFixed(2)}x</span>.
                      </div>
                    </div>
                  )}
                </div>

                {/* Micro-table breakdown */}
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="p-3 bg-orange-50/50 border border-orange-100 rounded-2xl text-center">
                    <span className="text-[10px] uppercase font-bold text-orange-600 tracking-wider">Calories</span>
                    <span className="font-extrabold text-slate-800 block text-lg mt-0.5">
                      {Math.round(analysisResult.calories * servingMultiplier)} <span className="text-xs">kcal</span>
                    </span>
                  </div>

                  <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-2xl text-center">
                    <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider">Protein</span>
                    <span className="font-extrabold text-slate-800 block text-lg mt-0.5">
                      {Math.round(analysisResult.protein * servingMultiplier)}g
                    </span>
                  </div>

                  <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-2xl text-center">
                    <span className="text-[10px] uppercase font-bold text-blue-600 tracking-wider">Carbohydrates</span>
                    <span className="font-extrabold text-slate-800 block text-lg mt-0.5">
                      {Math.round(analysisResult.carbs * servingMultiplier)}g
                    </span>
                  </div>

                  <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-2xl text-center">
                    <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-wider">Total Fats</span>
                    <span className="font-extrabold text-slate-800 block text-lg mt-0.5">
                      {Math.round(analysisResult.fat * servingMultiplier)}g
                    </span>
                  </div>
                </div>

                <div className="mt-4 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    <span className="font-extrabold text-emerald-600">Pros/Cons:</span> {analysisResult.healthAnalysis}
                  </div>
                  <div className="text-xs text-slate-500 leading-relaxed italic border-t border-slate-100 pt-2">
                    💡 <span className="font-bold text-slate-700">Aria Advice:</span> {analysisResult.suggestions}
                  </div>
                </div>

                {/* New Alert / Health Information for scanned Junk foods */}
                {(analysisResult.isJunk || analysisResult.alert) && (
                  <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-2xl space-y-3 shadow-xs">
                    <div className="flex items-center gap-2 text-rose-700 font-black text-xs uppercase tracking-wider">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 animate-pulse" />
                      <span>⚠️ Junk Food Threat Detection</span>
                    </div>
                    
                    <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                      {analysisResult.warning || (analysisResult.alert ? analysisResult.alert.split("\n\n")[0] : "This processed food item contains excessive quantities of ingredients linked to metabolic syndrome, arterial strain, and high systemic inflammation.")}
                    </p>

                    {/* Highly stylized alerts for Saturated Fats, Sodium, or Additives */}
                    <div className="space-y-2 pt-1">
                      {/* High Saturated Fats Warning */}
                      {(analysisResult.fat > 12 || /pizza|burger|cheese|fries|donut|muffin|chicken/i.test(analysisResult.foodName)) && (
                        <div className="p-2.5 bg-rose-100/60 rounded-xl border border-rose-200/50 flex gap-2 items-start">
                          <span className="text-xs shrink-0 mt-0.5">🍔</span>
                          <div>
                            <span className="block text-[10px] font-black text-rose-800 uppercase tracking-wide">High Saturated & Trans Fats</span>
                            <span className="block text-[10px] text-slate-600 font-medium leading-tight">
                              Industrial cooking oils and solid hydrogenated lipids elevate LDL bad cholesterol levels and create blood-vessel elasticity issues.
                            </span>
                          </div>
                        </div>
                      )}

                      {/* High Sodium Warning */}
                      {(analysisResult.sodiumIntake === "Excessive" || /pizza|burger|fries|chips|crisps|samosa/i.test(analysisResult.foodName)) && (
                        <div className="p-2.5 bg-rose-100/60 rounded-xl border border-rose-200/50 flex gap-2 items-start">
                          <span className="text-xs shrink-0 mt-0.5">🧂</span>
                          <div>
                            <span className="block text-[10px] font-black text-rose-800 uppercase tracking-wide">Excessive Sodium Load</span>
                            <span className="block text-[10px] text-slate-600 font-medium leading-tight">
                              High salt contents cause acute cellular water retention, raising central arterial blood pressure and loading renal processing pathways.
                            </span>
                          </div>
                        </div>
                      )}

                      {/* High Sugar & Artificial Additives Warning */}
                      {(analysisResult.sugar > 15 || /cola|soda|drink|red bull|energy|donut|muffin|sweets|jamun/i.test(analysisResult.foodName)) && (
                        <div className="p-2.5 bg-rose-100/60 rounded-xl border border-rose-200/50 flex gap-2 items-start">
                          <span className="text-xs shrink-0 mt-0.5">🧪</span>
                          <div>
                            <span className="block text-[10px] font-black text-rose-800 uppercase tracking-wide">Artificial Additives & Sugar Spike</span>
                            <span className="block text-[10px] text-slate-600 font-medium leading-tight">
                              Refined sucrose, high-fructose corn syrups, and synthetic dyes bypass natural liver defenses, leading to instant glycemic shocks.
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {analysisResult.alternative && (
                      <div className="mt-2 pt-2.5 border-t border-rose-100 space-y-2">
                        <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest block">
                          💡 Smart Swap Recommendation:
                        </span>
                        <div className="flex items-center justify-between gap-2 bg-white/70 p-2.5 rounded-xl border border-emerald-100">
                          <div>
                            <p className="font-black text-xs text-slate-800">{analysisResult.alternative}</p>
                            <p className="text-[10px] text-slate-500 font-bold">Recommended alternative for high nutritional density</p>
                          </div>
                          <span className="px-2 py-0.5 text-xs font-black text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-md shrink-0">
                            {analysisResult.alternativeCalories} kcal
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleLogAnalyzedFood(true)}
                          className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs uppercase tracking-wider"
                          id="log-analyzed-swap-btn"
                        >
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '3s' }} />
                          Log Smart Swap Instead
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleLogAnalyzedFood(false)}
                  className={`w-full py-3.5 text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                    analysisResult.isJunk 
                      ? "bg-rose-600 hover:bg-rose-700 text-white" 
                      : "bg-emerald-500 hover:bg-emerald-600 text-slate-900 shadow-emerald-500/10"
                  }`}
                  id="log-analyzed-food-btn"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log {analysisResult.isJunk ? "Junk Item anyway" : "this Meal"} to {mealSession}</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
