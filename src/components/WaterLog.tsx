import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Droplet, 
  Droplets, 
  Plus, 
  Minus, 
  Trash2, 
  Clock, 
  RotateCcw, 
  Sparkles, 
  Award, 
  TrendingUp, 
  Info,
  ChevronRight
} from "lucide-react";
import { DailyHealthStats } from "../types";

interface WaterLogProps {
  stats: DailyHealthStats;
  onUpdateStats: (newStats: DailyHealthStats) => void;
}

interface WaterEntry {
  id: string;
  amountMl: number;
  containerType: string;
  timestamp: string;
}

export default function WaterLog({ stats, onUpdateStats }: WaterLogProps) {
  const [entries, setEntries] = useState<WaterEntry[]>([]);
  const [customAmount, setCustomAmount] = useState<string>("250");
  const [customUnit, setCustomUnit] = useState<"ml" | "L">("ml");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Load entries on mount
  useEffect(() => {
    const cachedEntries = localStorage.getItem("water_log_entries");
    if (cachedEntries) {
      try {
        setEntries(JSON.parse(cachedEntries));
      } catch (e) {
        console.error("Error parsing cached water entries", e);
      }
    } else {
      // Seed with some friendly mock entries for a richer initial experience
      const initialMockEntries: WaterEntry[] = [
        {
          id: "w_1",
          amountMl: 500,
          containerType: "🍼 Water Bottle",
          timestamp: "08:30 AM"
        },
        {
          id: "w_2",
          amountMl: 250,
          containerType: "🥛 Glass of Water",
          timestamp: "10:15 AM"
        },
        {
          id: "w_3",
          amountMl: 350,
          containerType: "🥤 Office Mug",
          timestamp: "12:45 PM"
        }
      ];
      setEntries(initialMockEntries);
      localStorage.setItem("water_log_entries", JSON.stringify(initialMockEntries));
      
      // Update water consumed to match initial mock total (1.1L) if it was empty
      if (stats.waterConsumed === 0) {
        const totalL = 1.1;
        const updated = recalculateScore({ ...stats, waterConsumed: totalL });
        onUpdateStats(updated);
      }
    }
  }, []);

  // Sync to local storage
  const saveEntriesToCache = (newEntries: WaterEntry[]) => {
    setEntries(newEntries);
    localStorage.setItem("water_log_entries", JSON.stringify(newEntries));
  };

  // Helper to sync local water total to overall state & recalculate health score
  const updateMainWaterStats = (newEntries: WaterEntry[]) => {
    const totalMl = newEntries.reduce((acc, entry) => acc + entry.amountMl, 0);
    const totalLiters = parseFloat((totalMl / 1000).toFixed(2));
    
    const updatedStats = {
      ...stats,
      waterConsumed: totalLiters
    };
    
    const statsWithRecalculatedScore = recalculateScore(updatedStats);
    onUpdateStats(statsWithRecalculatedScore);
  };

  // Parity formula for score recalculation
  const recalculateScore = (newStats: DailyHealthStats) => {
    let rawScore = 100;

    // 1. Calorie Penalty: Off target
    const calDiff = Math.abs(newStats.caloriesConsumed - newStats.caloriesGoal);
    if (calDiff > 300) {
      rawScore -= Math.min(15, Math.round((calDiff - 300) / 30));
    }

    // 2. Sugar Penalty: High sugar is dangerous
    if (newStats.sugarConsumed > newStats.sugarGoal) {
      rawScore -= Math.min(20, Math.round((newStats.sugarConsumed - newStats.sugarGoal) * 2));
    }

    // 3. Protein Reward/Penalty
    const protRatio = newStats.proteinConsumed / newStats.proteinGoal;
    if (protRatio < 0.8) {
      rawScore -= Math.round((1 - protRatio) * 15);
    } else if (protRatio >= 1.0) {
      rawScore += 3; // Bonus
    }

    // 4. Water Reward/Penalty
    const waterRatio = newStats.waterConsumed / newStats.waterGoal;
    if (waterRatio < 0.8) {
      rawScore -= Math.round((1 - waterRatio) * 15);
    }

    // 5. Steps Reward/Penalty
    const stepsRatio = newStats.stepsCompleted / newStats.stepsGoal;
    if (stepsRatio < 0.8) {
      rawScore -= Math.round((1 - stepsRatio) * 15);
    }

    // 6. Sleep Reward/Penalty
    const sleepRatio = newStats.sleepDuration / newStats.sleepGoal;
    if (sleepRatio < 0.8) {
      rawScore -= Math.round((1 - sleepRatio) * 10);
    }

    // 7. Junk food penalty
    if (newStats.junkFoods.length > 0) {
      rawScore -= (newStats.junkFoods.length * 5);
    }

    const finalScore = Math.max(30, Math.min(100, rawScore));
    return { ...newStats, score: finalScore };
  };

  // Add water helper
  const handleAddWater = (amountMl: number, label: string) => {
    if (amountMl <= 0) return;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const newEntry: WaterEntry = {
      id: "w_" + Date.now(),
      amountMl,
      containerType: label,
      timestamp: timeString
    };

    const newEntries = [newEntry, ...entries];
    saveEntriesToCache(newEntries);
    updateMainWaterStats(newEntries);

    triggerSuccessAlert(`Successfully logged ${amountMl >= 1000 ? `${(amountMl/1000).toFixed(1)}L` : `${amountMl}ml`} of hydration!`);
  };

  // Custom added logic
  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const numValue = parseFloat(customAmount);
    if (isNaN(numValue) || numValue <= 0) return;

    let targetMl = numValue;
    if (customUnit === "L") {
      targetMl = numValue * 1000;
    }

    targetMl = Math.round(targetMl);
    handleAddWater(targetMl, customUnit === "L" ? `🧪 Custom Carafe (${numValue}L)` : `💧 Custom Add (${numValue}ml)`);
  };

  // Delete water entry
  const handleDeleteEntry = (id: string) => {
    const entryToDelete = entries.find(e => e.id === id);
    if (!entryToDelete) return;

    const remaining = entries.filter(e => e.id !== id);
    saveEntriesToCache(remaining);
    updateMainWaterStats(remaining);

    triggerSuccessAlert(`Removed ${entryToDelete.amountMl}ml entry.`);
  };

  // Reset today's entries
  const handleResetEntries = () => {
    if (window.confirm("Are you sure you want to reset today's water log?")) {
      saveEntriesToCache([]);
      updateMainWaterStats([]);
      triggerSuccessAlert("Today's water logs have been completely reset.");
    }
  };

  const triggerSuccessAlert = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg(null);
    }, 4000);
  };

  // Calculations
  const currentTotalMl = Math.round(stats.waterConsumed * 1000);
  const targetTotalMl = Math.round(stats.waterGoal * 1000);
  const percent = Math.min(100, Math.round((currentTotalMl / targetTotalMl) * 100));
  const remainingMl = Math.max(0, targetTotalMl - currentTotalMl);

  // Common quick presets
  const presets = [
    { label: "Glass", size: 250, emoji: "🥛", desc: "Standard Cup" },
    { label: "Medium Cup", size: 350, emoji: "🥤", desc: "Office Mug" },
    { label: "Small Bottle", size: 500, emoji: "🍼", desc: "Gym Shaker" },
    { label: "Large Carafe", size: 750, emoji: "🍶", desc: "Hydration Flask" },
    { label: "Mega Bottle", size: 1000, emoji: "💧", desc: "1.0 Litre Jug" },
  ];

  // Coaching tips generator based on hydration percent
  const getHydrationTip = () => {
    if (percent === 0) {
      return {
        title: "Dehydration Alert",
        text: "You haven't logged any water yet today. Drink a large glass right now to spark your cellular metabolism!",
        color: "from-rose-50 to-orange-50 border-rose-200 text-rose-800"
      };
    }
    if (percent < 50) {
      return {
        title: "Active Hydration Mode",
        text: "You're on your way, but still under 50% of your daily intake. Sip water consistently to maximize focus and burn fat efficiently.",
        color: "from-amber-50 to-orange-50 border-amber-200 text-amber-800"
      };
    }
    if (percent < 100) {
      return {
        title: "Great Hydration Baseline",
        text: "Fantastic momentum! You're over halfway to peak physical stamina. Drink another bottle to secure full points for your daily health score.",
        color: "from-sky-50 to-teal-50 border-sky-100 text-sky-800"
      };
    }
    return {
      title: "Champion Hydration Level",
      text: "Outstanding hydration! You've successfully hit 100% of your optimal fluid balance today. This improves digestion and aids active recovery.",
      color: "from-emerald-50 to-teal-50 border-emerald-200 text-emerald-800"
    };
  };

  const tip = getHydrationTip();

  return (
    <div className="space-y-6" id="water-log-viewport">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span className="w-9 h-9 bg-teal-500/10 text-teal-600 rounded-xl flex items-center justify-center">
              <Droplets className="w-5 h-5 animate-bounce" />
            </span>
            Real-time Water Log
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-0.5">
            Track fluids, log dynamic ml/liters, and secure your highest daily health index.
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetEntries}
          disabled={entries.length === 0}
          className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 hover:border-red-200 hover:bg-red-50 text-slate-500 hover:text-red-700 disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:border-slate-200 disabled:hover:text-slate-500 rounded-xl text-[11px] font-black transition-all uppercase tracking-wider cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Today
        </button>
      </div>

      {/* Alert toast notifications */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="p-3 bg-teal-600 text-slate-900 rounded-2xl text-[11px] font-black tracking-wide flex items-center gap-2.5 shadow-md shadow-teal-600/15"
            id="water-log-success-alert"
          >
            <span>✨</span>
            <p className="flex-1 text-white">{successMsg}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column - Real-time Stats & Dynamic Hydration Glass (Grid Span 7) */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-teal-500/5 rounded-full blur-3xl -z-1" />
            
            {/* Visual Liquid Cylinder Representation */}
            <div className="w-36 h-56 bg-slate-100 rounded-3xl border-4 border-slate-200/80 p-1 flex flex-col justify-end relative overflow-hidden shadow-inner shrink-0">
              {/* Grid Measurement Lines on Container */}
              <div className="absolute inset-y-0 right-2 flex flex-col justify-between text-[8px] font-bold text-slate-400 font-mono py-4 pointer-events-none z-10">
                <span>{stats.waterGoal.toFixed(1)}L</span>
                <span>{(stats.waterGoal * 0.75).toFixed(1)}L</span>
                <span>{(stats.waterGoal * 0.5).toFixed(1)}L</span>
                <span>{(stats.waterGoal * 0.25).toFixed(1)}L</span>
                <span>0L</span>
              </div>

              {/* Dynamic Filling Blue Fluid */}
              <motion.div
                className="w-full bg-gradient-to-t from-teal-500 to-sky-400 rounded-2xl relative"
                initial={{ height: "0%" }}
                animate={{ height: `${percent}%` }}
                transition={{ type: "spring", stiffness: 45, damping: 15 }}
              >
                {/* Flowing overlay highlights representing ripples */}
                <div className="absolute inset-x-0 top-0 h-4 bg-white/20 animate-pulse rounded-t-xl" />
                <div className="absolute inset-x-2 top-2 h-1 bg-white/10 rounded-full" />
                
                {/* Dynamic Bubble/Pulse visual effect inside liquid */}
                {percent > 5 && (
                  <div className="absolute inset-0 flex justify-around items-end pb-4 pointer-events-none">
                    <span className="w-1.5 h-1.5 bg-white/20 rounded-full animate-bounce delay-100" />
                    <span className="w-1 h-1 bg-white/20 rounded-full animate-bounce delay-300" />
                    <span className="w-2 h-2 bg-white/20 rounded-full animate-bounce" />
                  </div>
                )}

                {/* Percentage readout inside the blue liquid if big enough */}
                {percent > 20 && (
                  <span className="absolute inset-x-0 bottom-4 text-center text-[10px] font-black text-slate-900 bg-white/30 backdrop-blur-xs mx-auto px-2 py-0.5 rounded-full max-w-fit tracking-wider">
                    {percent}%
                  </span>
                )}
              </motion.div>

              {/* Float Glass Reflex highlight */}
              <div className="absolute inset-y-0 left-2 w-3 bg-white/10 rounded-full pointer-events-none" />
            </div>

            {/* Metrics and Goal Dashboard Section */}
            <div className="flex-1 space-y-4">
              <span className="px-2.5 py-1 bg-teal-50 text-teal-700 text-[10px] font-black uppercase tracking-wider rounded-lg max-w-fit">
                Hydration Biometrics
              </span>
              
              <div className="space-y-1">
                <h3 className="text-4xl font-black text-slate-800 tracking-tight">
                  {(currentTotalMl / 1000).toFixed(2)} <span className="text-lg font-bold text-slate-400">Litres</span>
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
                  <span>Logged so far today</span>
                  <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded-md font-mono text-slate-600">
                    {currentTotalMl.toLocaleString()} ml
                  </span>
                </div>
              </div>

              {/* Target progress tracker */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Daily Target</span>
                  <span className="text-sm font-black text-slate-700">{stats.waterGoal} Litres</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Remaining</span>
                  <span className="text-sm font-black text-teal-600">
                    {remainingMl > 0 ? `${(remainingMl / 1000).toFixed(2)}L` : "Completed! 🎉"}
                  </span>
                </div>
              </div>

              {/* Quick status progress line */}
              <div className="space-y-1 pt-1">
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div 
                    className="bg-teal-500 h-2 rounded-full transition-all duration-500" 
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] font-bold text-slate-400">
                  <span>0%</span>
                  <span>Goal ({stats.waterGoal}L)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Container Preset Selector */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs space-y-4">
            <div>
              <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-teal-500" />
                Select Container Presets
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                Quick-add common beverage quantities in one click.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {presets.map((preset) => (
                <button
                  type="button"
                  key={preset.size}
                  onClick={() => handleAddWater(preset.size, `${preset.emoji} ${preset.label}`)}
                  className="bg-slate-50 hover:bg-teal-50 hover:border-teal-200 border border-slate-100 rounded-2xl p-3 flex flex-col items-center text-center transition-all cursor-pointer group"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform">
                    {preset.emoji}
                  </span>
                  <span className="block text-xs font-black text-slate-700 mt-1.5 leading-none">
                    {preset.size}ml
                  </span>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mt-0.5 scale-90">
                    {preset.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Interactive Hydration Coach Card */}
          <div className={`border rounded-3xl p-5 bg-gradient-to-r ${tip.color} transition-all`}>
            <div className="flex gap-3 items-start">
              <span className="w-8 h-8 bg-white rounded-xl flex items-center justify-center text-lg shrink-0 shadow-xs">
                💡
              </span>
              <div className="space-y-1">
                <h5 className="font-black text-slate-800 text-xs uppercase tracking-wider">
                  {tip.title}
                </h5>
                <p className="text-[11px] font-medium leading-relaxed">
                  {tip.text}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column - Custom Amount Calculator & Daily Timeline (Grid Span 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Custom Amount Calculator Form */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs space-y-4">
            <div>
              <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-sky-500" />
                Add Custom Water Intake
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                Perfect for logging precise measurements from custom flasks.
              </p>
            </div>

            <form onSubmit={handleAddCustom} className="space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="number"
                    min="1"
                    max="5000"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="w-full text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    placeholder="Enter hydration amount"
                  />
                </div>
                
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomUnit("ml");
                      // Reset to sensible default ml if it was in liters
                      if (customUnit === "L") {
                        setCustomAmount("250");
                      }
                    }}
                    className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                      customUnit === "ml" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    ml
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomUnit("L");
                      // Reset to sensible default liters if it was in ml
                      if (customUnit === "ml") {
                        setCustomAmount("0.5");
                      }
                    }}
                    className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                      customUnit === "L" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    Litres
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-[9px] font-bold text-slate-400 italic">
                  * Equals approximately {customUnit === "ml" ? (parseFloat(customAmount) || 0) : ((parseFloat(customAmount) || 0) * 1000)} ml
                </span>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black rounded-xl transition-all shadow-xs flex items-center gap-1 uppercase tracking-wider cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Log Fluid
                </button>
              </div>
            </form>
          </div>

          {/* Intake History Timeline */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Today's Timeline Log
                </h4>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                  Your hydration journal entries.
                </p>
              </div>
              <span className="text-[10px] bg-slate-100 font-black text-slate-600 px-2 py-0.5 rounded-full">
                {entries.length} drink{entries.length !== 1 ? "s" : ""}
              </span>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {entries.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-8 text-center border border-dashed border-slate-200 rounded-2xl"
                  >
                    <span className="text-3xl">🏜️</span>
                    <p className="text-xs text-slate-400 font-bold mt-2">
                      No water entries recorded today.
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                      Use the quick presets or calculator to log water and fuel your body.
                    </p>
                  </motion.div>
                ) : (
                  entries.map((entry) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="p-3 hover:bg-slate-50 border border-slate-100/70 rounded-2xl flex justify-between items-center transition-all group"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg bg-teal-50 p-1.5 rounded-xl text-teal-600">
                          <Droplet className="w-4 h-4 fill-current" />
                        </span>
                        <div>
                          <span className="block text-xs font-black text-slate-700 leading-snug">
                            {entry.containerType}
                          </span>
                          <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-2.5 h-2.5" />
                            {entry.timestamp}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-800 font-mono bg-slate-100 px-2 py-0.5 rounded-md">
                          +{entry.amountMl}ml
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
