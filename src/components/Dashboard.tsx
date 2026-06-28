import React, { useState } from "react";
import { motion } from "motion/react";
import { DailyHealthStats, UserProfile } from "../types";
import {
  Flame,
  Plus,
  Compass,
  Smile,
  Zap,
  Activity,
  Award,
  AlertTriangle,
  Sparkles,
  Droplet,
  Coffee,
  Footprints,
  Moon,
  Apple,
  Trash2,
  BookOpen
} from "lucide-react";

interface DashboardProps {
  stats: DailyHealthStats;
  profile: UserProfile;
  onUpdateStats: (newStats: DailyHealthStats) => void;
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ stats, profile, onUpdateStats, onNavigate }: DashboardProps) {
  const [quickLogItem, setQuickLogItem] = useState("");
  const [quickLogCalories, setQuickLogCalories] = useState(250);
  const [quickLogMealType, setQuickLogMealType] = useState<"Breakfast" | "Lunch" | "Dinner" | "Snack">("Snack");
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isBiometricsOpen, setIsBiometricsOpen] = useState(false);

  // Form states for manual daily data collection
  const [formSteps, setFormSteps] = useState(stats.stepsCompleted);
  const [formSleep, setFormSleep] = useState(stats.sleepDuration);
  const [formWater, setFormWater] = useState(stats.waterConsumed);
  const [formExercise, setFormExercise] = useState(stats.exerciseMinutes);
  const [formCalories, setFormCalories] = useState(stats.caloriesConsumed);
  const [formProtein, setFormProtein] = useState(stats.proteinConsumed);
  const [formCarbs, setFormCarbs] = useState(stats.carbsConsumed);
  const [formFats, setFormFats] = useState(stats.fatsConsumed);
  const [formSugar, setFormSugar] = useState(stats.sugarConsumed);
  const [formFruits, setFormFruits] = useState(stats.fruitsConsumed);
  const [formVegetables, setFormVegetables] = useState(stats.vegetablesConsumed);
  const [formDryFruits, setFormDryFruits] = useState(stats.dryFruitsConsumed);

  const openBiometricsModal = () => {
    setFormSteps(stats.stepsCompleted);
    setFormSleep(stats.sleepDuration);
    setFormWater(stats.waterConsumed);
    setFormExercise(stats.exerciseMinutes);
    setFormCalories(stats.caloriesConsumed);
    setFormProtein(stats.proteinConsumed);
    setFormCarbs(stats.carbsConsumed);
    setFormFats(stats.fatsConsumed);
    setFormSugar(stats.sugarConsumed);
    setFormFruits(stats.fruitsConsumed);
    setFormVegetables(stats.vegetablesConsumed);
    setFormDryFruits(stats.dryFruitsConsumed);
    setIsBiometricsOpen(true);
  };

  const handleSaveBiometrics = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedStats: DailyHealthStats = {
      ...stats,
      stepsCompleted: Number(formSteps),
      sleepDuration: Number(formSleep),
      waterConsumed: Number(formWater),
      exerciseMinutes: Number(formExercise),
      caloriesConsumed: Number(formCalories),
      proteinConsumed: Number(formProtein),
      carbsConsumed: Number(formCarbs),
      fatsConsumed: Number(formFats),
      sugarConsumed: Number(formSugar),
      fruitsConsumed: Number(formFruits),
      vegetablesConsumed: Number(formVegetables),
      dryFruitsConsumed: Number(formDryFruits),
    };
    recalculateScore(updatedStats);
    setIsBiometricsOpen(false);
  };

  // Helper to add a glass of water (250ml = 0.25L)
  const addWater = () => {
    const newWater = Math.min(stats.waterGoal, stats.waterConsumed + 0.25);
    recalculateScore({ ...stats, waterConsumed: Number(newWater.toFixed(2)) });
  };

  // Helper to log steps
  const addSteps = (amount: number) => {
    const newSteps = Math.min(25000, stats.stepsCompleted + amount);
    recalculateScore({ ...stats, stepsCompleted: newSteps });
  };

  // Helper to log sleep (add 15 mins = 0.25h)
  const addSleep = () => {
    const newSleep = Math.min(24, stats.sleepDuration + 0.5);
    recalculateScore({ ...stats, sleepDuration: newSleep });
  };

  // Helper to log fruit
  const addFruit = () => {
    const newFruits = Math.min(10, stats.fruitsConsumed + 1);
    recalculateScore({ ...stats, fruitsConsumed: newFruits });
  };

  // Quick log any custom food
  const handleQuickLogFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickLogItem.trim()) return;

    // Estimate generic macros for standard quick items
    const isSweet = /cake|cookie|sugar|donut|chocolate|sweet|icecream/i.test(quickLogItem);
    const isJunk = /pizza|burger|fries|cola|soda|junk|chips|fry/i.test(quickLogItem);
    const isProteinRich = /egg|chicken|paneer|protein|fish|meat|tofu|lentil/i.test(quickLogItem);

    const estProt = isProteinRich ? Math.round(quickLogCalories * 0.1) : Math.round(quickLogCalories * 0.04);
    const estFat = isJunk ? Math.round(quickLogCalories * 0.05) : Math.round(quickLogCalories * 0.02);
    const estSugar = isSweet ? Math.round(quickLogCalories * 0.15) : (isJunk ? 5 : 2);
    const estCarb = Math.max(5, Math.round((quickLogCalories - (estProt * 4) - (estFat * 9)) / 4));

    const updatedStats = {
      ...stats,
      caloriesConsumed: stats.caloriesConsumed + quickLogCalories,
      proteinConsumed: stats.proteinConsumed + estProt,
      carbsConsumed: stats.carbsConsumed + estCarb,
      fatsConsumed: stats.fatsConsumed + estFat,
      sugarConsumed: stats.sugarConsumed + estSugar,
    };

    if (isJunk || isSweet) {
      updatedStats.junkFoods = [...updatedStats.junkFoods, quickLogItem.trim()];
    }

    recalculateScore(updatedStats);
    setQuickLogItem("");
    setIsLogOpen(false);
  };

  // Remove a junk food item
  const removeJunkFood = (index: number) => {
    const newJunk = [...stats.junkFoods];
    newJunk.splice(index, 1);
    recalculateScore({ ...stats, junkFoods: newJunk });
  };

  // Core formula to dynamically calculate the 100-point Health Score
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
    onUpdateStats({ ...newStats, score: finalScore });
  };

  const scoreLabel = (score: number) => {
    if (score >= 90) return { title: "Excellent", stars: "⭐⭐⭐⭐⭐", color: "text-emerald-600 bg-emerald-50 border-emerald-200" };
    if (score >= 80) return { title: "Very Good", stars: "⭐⭐⭐⭐", color: "text-green-600 bg-green-50 border-green-200" };
    if (score >= 65) return { title: "Good Balance", stars: "⭐⭐⭐", color: "text-blue-600 bg-blue-50 border-blue-200" };
    return { title: "Needs Focus", stars: "⭐⭐", color: "text-amber-600 bg-amber-50 border-amber-200" };
  };

  const status = scoreLabel(stats.score);

  // Time-based Greeting
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return "Good Morning";
    if (hr < 17) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <div className="space-y-6" id="dashboard-wrapper">
      {/* Welcome Hero Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-slate-900 text-white rounded-3xl relative overflow-hidden" id="dashboard-welcome-hero">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -z-1" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-teal-500/10 rounded-full blur-2xl -z-1" />
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">AI Daily Health Coach</span>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight mt-1">
            {getGreeting()}, {profile.name || "Sudharshan"} 👋
          </h1>
          <p className="text-slate-300 text-sm mt-1 max-w-lg">
            Your personalized report prepares at <span className="text-emerald-400 font-semibold">8:30 PM tonight</span>. Keep logging to optimize your daily Wellness Blueprint.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={openBiometricsModal}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold rounded-2xl text-xs transition-all flex items-center gap-1.5 shadow-md shadow-emerald-500/20 cursor-pointer"
            id="log-biometrics-hero-btn"
          >
            <Plus className="w-4 h-4" />
            Log Daily Biometrics
          </button>
          <button
            onClick={() => setIsLogOpen(true)}
            className="px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold rounded-2xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            id="log-food-hero-btn"
          >
            <Plus className="w-4 h-4" />
            Log Custom Snack
          </button>
          <button
            onClick={() => onNavigate("scanner")}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-2xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            id="quick-scan-hero-btn"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            AI Scan Meal
          </button>
        </div>
      </div>

      {/* Main Grid: Score vs Progress Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core health score Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between" id="health-score-card">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-slate-800">Today's Health Score</h3>
              <p className="text-slate-400 text-xs">Calculated in real-time</p>
            </div>
            <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${status.color}`}>
              {status.title} {status.stars}
            </span>
          </div>

          <div className="my-6 flex justify-center items-center">
            <div className="relative w-36 h-36 flex items-center justify-center">
              {/* Score Indicator Ring */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="#e2e8f0"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke={stats.score >= 85 ? "#10b981" : stats.score >= 70 ? "#10b981" : "#f59e0b"}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="264"
                  strokeDashoffset={264 - (264 * stats.score) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-4xl font-extrabold text-slate-800 tracking-tight">{stats.score}</span>
                <span className="text-slate-400 font-semibold text-xs block mt-0.5">/ 100</span>
              </div>
            </div>
          </div>

          <div className="text-center bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
            <p className="text-xs text-slate-500 font-medium">
              {stats.score >= 90
                ? "🌟 Amazing job! Your lifestyle targets are perfectly balanced today."
                : stats.score >= 75
                ? "👍 Great balance! Improve further by matching missing micro-targets."
                : "⚠️ Coach Aria recommends taking a brief walk or drinking water to boost your score."}
            </p>
          </div>
        </div>

        {/* Calories Tracker Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between" id="calories-tracker-card">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-800">Calories Balance</h3>
              <p className="text-slate-400 text-xs">Energy Budget Today</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600">
              <Flame className="w-5 h-5 fill-current" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 my-5 text-center">
            <div className="p-2 bg-slate-50 rounded-xl">
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Goal</div>
              <div className="text-sm font-bold text-slate-700">{stats.caloriesGoal} kcal</div>
            </div>
            <div className="p-2 bg-emerald-50 rounded-xl">
              <div className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider">Consumed</div>
              <div className="text-sm font-bold text-emerald-700">{stats.caloriesConsumed} kcal</div>
            </div>
            <div className="p-2 bg-amber-50 rounded-xl">
              <div className="text-[10px] uppercase font-bold text-amber-600 tracking-wider">Remaining</div>
              <div className="text-sm font-bold text-amber-700">
                {Math.max(0, stats.caloriesGoal - stats.caloriesConsumed)} kcal
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400">Daily Progress</span>
              <span className="text-slate-700">
                {Math.round((stats.caloriesConsumed / stats.caloriesGoal) * 100)}%
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  stats.caloriesConsumed > stats.caloriesGoal + 150 ? "bg-red-500" : "bg-emerald-500"
                }`}
                style={{ width: `${Math.min(100, (stats.caloriesConsumed / stats.caloriesGoal) * 100)}%` }}
              />
            </div>
          </div>

          <div className="mt-4 text-xs flex items-start gap-2 bg-amber-50/50 p-2.5 rounded-xl border border-amber-100/50">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-amber-800">
              {stats.caloriesConsumed > stats.caloriesGoal
                ? "Overcalorie target slightly. Opt for highly clean foods for remainder of the day."
                : "Excellent control! You have safely maintained your calorie balance."}
            </p>
          </div>
        </div>

        {/* AI Quick Actions */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between" id="ai-quick-coach-panel">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Coach Aria Smart Tips</span>
            </div>
            <h3 className="font-bold text-slate-800 text-base mb-3">Instant Recommendations</h3>
            
            <div className="space-y-3">
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-2xl text-xs text-indigo-900 flex gap-2">
                <span className="text-base">🥚</span>
                <div>
                  <span className="font-semibold block">Missing Protein</span>
                  Eat 2 boiled eggs or paneer tomorrow morning.
                </div>
              </div>
              <div className="p-3 bg-teal-50 border border-teal-100 rounded-2xl text-xs text-teal-900 flex gap-2">
                <span className="text-base">💧</span>
                <div>
                  <span className="font-semibold block">Water Reminder</span>
                  Drink one more bottle before bedtime to reach your 3L goal.
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              onClick={addWater}
              className="py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
              id="log-water-quick-btn"
            >
              <Droplet className="w-3.5 h-3.5 fill-current" />
              +250ml Water
            </button>
            <button
              onClick={() => addSteps(1500)}
              className="py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
              id="log-steps-quick-btn"
            >
              <Footprints className="w-3.5 h-3.5" />
              +1,500 Steps
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Micro Trackers Grid */}
      <h3 className="font-bold text-slate-800 text-lg mt-8 mb-4">Core Nutrients & Activities</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="micro-trackers-grid">
        
        {/* Protein */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">🥩 Protein</span>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              {stats.proteinConsumed}g / {stats.proteinGoal}g
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 my-2">
            <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${Math.min(100, (stats.proteinConsumed / stats.proteinGoal) * 100)}%` }} />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Suggestion: <span className="text-emerald-700 font-medium">Add protein powder or lentils tomorrow morning.</span>
          </p>
        </div>

        {/* Carbohydrates */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">🍞 Carbohydrates</span>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              {stats.carbsConsumed}g / {stats.carbsGoal}g
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 my-2">
            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${Math.min(100, (stats.carbsConsumed / stats.carbsGoal) * 100)}%` }} />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Status: <span className="text-blue-700 font-medium">Perfect Balance ⭐⭐⭐⭐⭐</span>
          </p>
        </div>

        {/* Healthy Fats */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">🥑 Healthy Fats</span>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              {stats.fatsConsumed}g / {stats.fatsGoal}g
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 my-2">
            <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${Math.min(100, (stats.fatsConsumed / stats.fatsGoal) * 100)}%` }} />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Status: <span className="text-indigo-700 font-medium">Excellent Source</span>
          </p>
        </div>

        {/* Sugar */}
        <div className={`border rounded-2xl p-4 shadow-sm flex flex-col justify-between ${
          stats.sugarConsumed > stats.sugarGoal ? "bg-red-50/30 border-red-200" : "bg-white border-slate-100"
        }`}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">🍬 Sugar</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              stats.sugarConsumed > stats.sugarGoal ? "text-red-600 bg-red-100 animate-pulse" : "text-slate-600 bg-slate-100"
            }`}>
              {stats.sugarConsumed}g / Max {stats.sugarGoal}g
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 my-2">
            <div className={`h-2 rounded-full ${stats.sugarConsumed > stats.sugarGoal ? "bg-red-500" : "bg-slate-600"}`} style={{ width: `${Math.min(100, (stats.sugarConsumed / stats.sugarGoal) * 100)}%` }} />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            AI Advice: <span className={stats.sugarConsumed > stats.sugarGoal ? "text-red-700 font-semibold" : "text-slate-700 font-medium"}>
              {stats.sugarConsumed > stats.sugarGoal ? "⚠️ Reduce sugary drinks tomorrow." : "Perfect sweet balance."}
            </span>
          </p>
        </div>

        {/* Water */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase">💧 Water Intake</span>
            <span className="text-xs font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full">
              {stats.waterConsumed}L / {stats.waterGoal}L
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 my-2">
            <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${Math.min(100, (stats.waterConsumed / stats.waterGoal) * 100)}%` }} />
          </div>
          <button
            onClick={addWater}
            className="text-[11px] text-emerald-600 font-bold hover:underline text-left mt-1 flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Drink 250ml glass
          </button>
        </div>

        {/* Walking steps */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase">🚶 Walking Steps</span>
            <span className="text-xs font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full">
              {stats.stepsCompleted.toLocaleString()} / {stats.stepsGoal.toLocaleString()}
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 my-2">
            <div className="bg-sky-500 h-2 rounded-full" style={{ width: `${Math.min(100, (stats.stepsCompleted / stats.stepsGoal) * 100)}%` }} />
          </div>
          <div className="text-[9px] text-amber-600 bg-amber-50 border border-amber-100/60 rounded-md p-1.5 leading-snug mb-2 font-semibold">
            🚗 Commuting? Use the <strong>Steps Calculator</strong> to filter out road vibrations so only walking is counted!
          </div>
          <div className="flex justify-between items-center mt-1">
            <button
              onClick={() => addSteps(2500)}
              className="text-[11px] text-emerald-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Walk 2,500 steps
            </button>
            <button
              onClick={() => onNavigate("steps_calc")}
              className="text-[10px] text-indigo-600 hover:text-indigo-800 font-extrabold flex items-center gap-0.5 cursor-pointer hover:underline"
              id="dashboard-open-steps-calculator"
            >
              Calculator ⚡
            </button>
          </div>
        </div>

        {/* Sleep tracker */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase">😴 Sleep Quality</span>
            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
              {stats.sleepDuration} hrs / {stats.sleepGoal} hrs
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 my-2">
            <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${Math.min(100, (stats.sleepDuration / stats.sleepGoal) * 100)}%` }} />
          </div>
          <button
            onClick={addSleep}
            className="text-[11px] text-emerald-600 font-bold hover:underline text-left mt-1 flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Log 30 minutes sleep
          </button>
        </div>

        {/* Fruits tracker */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase">🍎 Fruits Intake</span>
            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
              {stats.fruitsConsumed} / {stats.fruitsGoal} Servings
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 my-2">
            <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${Math.min(100, (stats.fruitsConsumed / stats.fruitsGoal) * 100)}%` }} />
          </div>
          <button
            onClick={addFruit}
            className="text-[11px] text-emerald-600 font-bold hover:underline text-left mt-1 flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add Fruit Serving
          </button>
        </div>
      </div>

      {/* Junk Food & Heart Health Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        
        {/* Junk Food Analysis Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm" id="junk-food-card">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-bold text-slate-800">Junk Foods Registered</h3>
              <p className="text-slate-400 text-xs">Monitored to predict saturated fat spikes</p>
            </div>
            <span className="px-2 py-1 text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-200 rounded-md">
              Saturated Fat Alert
            </span>
          </div>

          {stats.junkFoods.length === 0 ? (
            <div className="py-8 text-center bg-emerald-50/20 border border-dashed border-emerald-100 rounded-2xl">
              <Smile className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-emerald-800">No Junk Food registered today!</p>
              <p className="text-xs text-slate-400 mt-0.5">Your body is highly grateful for this clean energy.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {stats.junkFoods.map((food, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 text-xs font-bold border border-red-100 rounded-xl"
                  >
                    <span>🍔 {food}</span>
                    <button
                      onClick={() => removeJunkFood(i)}
                      className="text-red-400 hover:text-red-700 ml-1 focus:outline-none"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="p-3.5 bg-red-50/50 border border-red-100 rounded-2xl text-xs text-red-900 mt-2">
                <span className="font-bold">⚠️ AI Saturated Fat Analysis:</span> Saturated fats from junk inputs are high today. Aria suggests swapping subsequent meals for fiber-rich steamed vegetables and healthy lean proteins like grilled paneer or legumes.
              </div>
            </div>
          )}
        </div>

        {/* Heart Health Predictors Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm" id="heart-health-card">
          <h3 className="font-bold text-slate-800 mb-1">❤️ Core Heart Predictors</h3>
          <p className="text-slate-400 text-xs mb-4">Estimations driven by nutrient ratios</p>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl">
              <div className="flex items-center gap-3">
                <span className="text-xl">🧂</span>
                <div>
                  <span className="font-bold text-slate-800 text-xs block">Estimated Sodium Intake</span>
                  <span className="text-[10px] text-slate-400">Target below 2300mg</span>
                </div>
              </div>
              <span className="px-2.5 py-1 text-xs font-bold rounded-lg text-emerald-700 bg-emerald-50 border border-emerald-100">
                {stats.sodiumIntake}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl">
              <div className="flex items-center gap-3">
                <span className="text-xl">🌾</span>
                <div>
                  <span className="font-bold text-slate-800 text-xs block">Estimated Fiber Intake</span>
                  <span className="text-[10px] text-slate-400">Target 25g - 30g</span>
                </div>
              </div>
              <span className="px-2.5 py-1 text-xs font-bold rounded-lg text-indigo-700 bg-indigo-50 border border-indigo-100">
                {stats.fiberIntake}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl">
              <div className="flex items-center gap-3">
                <span className="text-xl">🍌</span>
                <div>
                  <span className="font-bold text-slate-800 text-xs block">Estimated Potassium</span>
                  <span className="text-[10px] text-slate-400">Target above 3500mg</span>
                </div>
              </div>
              <span className="px-2.5 py-1 text-xs font-bold rounded-lg text-amber-700 bg-amber-50 border border-amber-100">
                {stats.potassiumIntake}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Slide-out Custom Food Log Drawer (styled as inline modal) */}
      {isLogOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl relative"
          >
            <h3 className="text-lg font-bold text-slate-800 mb-1">Log Custom Food</h3>
            <p className="text-slate-400 text-xs mb-4">Aria will instantly estimate its nutrient breakdown.</p>

            <form onSubmit={handleQuickLogFood} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Food Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Garlic Naan, Cheese Burger, Almonds"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  value={quickLogItem}
                  onChange={(e) => setQuickLogItem(e.target.value)}
                  id="quick-log-food-name"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Meal Session</label>
                  <select
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    value={quickLogMealType}
                    onChange={(e) => setQuickLogMealType(e.target.value as any)}
                    id="quick-log-session-select"
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Snack">Snack</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Calories (kcal)</label>
                  <input
                    type="number"
                    min="1"
                    max="3000"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    value={quickLogCalories}
                    onChange={(e) => setQuickLogCalories(Number(e.target.value))}
                    id="quick-log-calories-input"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end mt-6">
                <button
                  type="button"
                  onClick={() => setIsLogOpen(false)}
                  className="px-4 py-2 text-slate-500 font-semibold text-xs bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-slate-900 font-bold text-xs bg-emerald-400 hover:bg-emerald-500 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-400/10"
                >
                  Log to Diet
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* New Collect Daily Bases Real Data Biometrics Modal */}
      {isBiometricsOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl bg-white rounded-3xl p-6 md:p-8 shadow-2xl relative my-8"
            id="daily-biometrics-log-modal"
          >
            <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-xl font-extrabold text-slate-950 flex items-center gap-2">
                  <span>📝 Collect Daily Client Biometrics</span>
                  <span className="px-2 py-0.5 text-[10px] font-extrabold bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full uppercase tracking-wider">
                    Daily Bases
                  </span>
                </h3>
                <p className="text-slate-400 text-xs mt-1">
                  Input actual parameters directly from smartwatches, scales, or manual trackers to compute precise health ratios.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBiometricsOpen(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveBiometrics} className="space-y-6">
              
              {/* Section 1: Physical Activity */}
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">
                  🏃 Activity & Sleep Parameters
                </span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Steps Completed</label>
                    <input
                      type="number"
                      min="0"
                      max="100000"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                      value={formSteps}
                      onChange={(e) => setFormSteps(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Sleep Duration (Hours)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="24"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                      value={formSleep}
                      onChange={(e) => setFormSleep(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Active Exercise (Minutes)</label>
                    <input
                      type="number"
                      min="0"
                      max="1440"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                      value={formExercise}
                      onChange={(e) => setFormExercise(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Core Nutrition */}
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">
                  🍎 Calorie & Macronutrient Budget
                </span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Calories Consumed</label>
                    <input
                      type="number"
                      min="0"
                      max="10000"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-emerald-700"
                      value={formCalories}
                      onChange={(e) => setFormCalories(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Protein (grams)</label>
                    <input
                      type="number"
                      min="0"
                      max="500"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                      value={formProtein}
                      onChange={(e) => setFormProtein(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Carbohydrates (g)</label>
                    <input
                      type="number"
                      min="0"
                      max="1000"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                      value={formCarbs}
                      onChange={(e) => setFormCarbs(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Fats (grams)</label>
                    <input
                      type="number"
                      min="0"
                      max="300"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                      value={formFats}
                      onChange={(e) => setFormFats(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Hydration & Micronutrients */}
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">
                  💧 Hydration & Micro Goals
                </span>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
                  <div className="md:col-span-1">
                    <label className="block text-xs font-bold text-slate-600 mb-1">Water (Litres)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="20"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-blue-600"
                      value={formWater}
                      onChange={(e) => setFormWater(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-xs font-bold text-slate-600 mb-1">Sugar (grams)</label>
                    <input
                      type="number"
                      min="0"
                      max="300"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                      value={formSugar}
                      onChange={(e) => setFormSugar(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-xs font-bold text-slate-600 mb-1">Fruits (servings)</label>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold animate-pulse"
                      value={formFruits}
                      onChange={(e) => setFormFruits(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-xs font-bold text-slate-600 mb-1">Vegetables (grams)</label>
                    <input
                      type="number"
                      min="0"
                      max="2000"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                      value={formVegetables}
                      onChange={(e) => setFormVegetables(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-xs font-bold text-slate-600 mb-1">Dry Fruits (g)</label>
                    <input
                      type="number"
                      min="0"
                      max="500"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                      value={formDryFruits}
                      onChange={(e) => setFormDryFruits(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Action row */}
              <div className="flex gap-2.5 justify-end border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setIsBiometricsOpen(false)}
                  className="px-5 py-3 text-slate-500 hover:text-slate-800 font-bold text-xs bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 text-slate-900 font-black text-xs bg-emerald-400 hover:bg-emerald-500 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-400/20"
                >
                  Save Daily Data
                </button>
              </div>

            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
