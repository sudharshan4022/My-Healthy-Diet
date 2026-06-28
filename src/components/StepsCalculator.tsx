import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Footprints,
  Sparkles,
  Flame,
  Clock,
  Compass,
  Plus,
  RotateCcw,
  Sliders,
  Scale,
  TrendingUp,
  Info,
  CheckCircle,
  Activity,
  Heart,
  Trophy,
  CalendarDays,
  ArrowUpRight
} from "lucide-react";
import { DailyHealthStats, UserProfile } from "../types";

interface StepsCalculatorProps {
  stats: DailyHealthStats;
  profile: UserProfile;
  onUpdateStats: (newStats: DailyHealthStats) => void;
}

interface ActivityType {
  id: string;
  name: string;
  emoji: string;
  stepsPerMin: number;
  met: number; // Metabolic Equivalent of Task for calorie calculations
  category: "Walk/Run" | "Sports" | "Daily Chores";
}

const ACTIVITIES: ActivityType[] = [
  { id: "casual_walk", name: "Casual Walking (3 km/h)", emoji: "🚶", stepsPerMin: 100, met: 2.5, category: "Walk/Run" },
  { id: "brisk_walk", name: "Brisk Walking (5.5 km/h)", emoji: "🚶‍♂️", stepsPerMin: 130, met: 3.5, category: "Walk/Run" },
  { id: "power_walk", name: "Power Walking (7 km/h)", emoji: "🏃‍♀️", stepsPerMin: 150, met: 4.5, category: "Walk/Run" },
  { id: "jogging", name: "Jogging (8.5 km/h)", emoji: "🏃", stepsPerMin: 180, met: 7.0, category: "Walk/Run" },
  { id: "running", name: "Fast Running (11 km/h)", emoji: "🏃‍♂️", stepsPerMin: 220, met: 10.0, category: "Walk/Run" },
  { id: "stair_climbing", name: "Stair Climbing", emoji: "🪜", stepsPerMin: 160, met: 9.0, category: "Walk/Run" },
  { id: "cycling_leisure", name: "Cycling (Leisurely)", emoji: "🚲", stepsPerMin: 110, met: 4.0, category: "Sports" },
  { id: "cycling_moderate", name: "Cycling (Moderate/Fast)", emoji: "🚴", stepsPerMin: 170, met: 8.0, category: "Sports" },
  { id: "swimming", name: "Leisurely Swimming", emoji: "🏊", stepsPerMin: 140, met: 6.0, category: "Sports" },
  { id: "badminton_tennis", name: "Badminton / Racket Sports", emoji: "🏸", stepsPerMin: 135, met: 5.0, category: "Sports" },
  { id: "yoga_pilates", name: "Yoga / Stretch Pilates", emoji: "🧘", stepsPerMin: 50, met: 2.5, category: "Daily Chores" },
  { id: "housework", name: "Housework & Deep Cleaning", emoji: "🧹", stepsPerMin: 75, met: 3.0, category: "Daily Chores" },
  { id: "vehicle_driving", name: "Vehicle Driving (No Steps)", emoji: "🚗", stepsPerMin: 0, met: 1.5, category: "Daily Chores" },
];

export default function StepsCalculator({ stats, profile, onUpdateStats }: StepsCalculatorProps) {
  const [selectedActivity, setSelectedActivity] = useState<string>("brisk_walk");
  const [duration, setDuration] = useState<number>(30); // minutes
  const [customWeight, setCustomWeight] = useState<number>(profile.weight || 79.4);
  const [customHeight, setCustomHeight] = useState<number>(profile.height || 175);
  const [categoryFilter, setCategoryFilter] = useState<"All" | "Walk/Run" | "Sports" | "Daily Chores">("All");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [weeklyAchievements, setWeeklyAchievements] = useState<boolean[]>([
    true, true, true, true, true, false, false // Default: 5 out of 7 days met
  ]);

  // Vehicle driving steps filter states
  const [drivingMinutes, setDrivingMinutes] = useState<number>(30);
  const [vehicleType, setVehicleType] = useState<"car" | "motorcycle" | "bus" | "train">("car");
  const [manualDeduction, setManualDeduction] = useState<number>(150);
  const [deductionType, setDeductionType] = useState<"auto" | "manual">("auto");
  
  const daysHitLastWeek = weeklyAchievements.filter(Boolean).length;

  const handleSetDaysHitLastWeek = (days: number) => {
    const newAchievements = Array(7).fill(false).map((_, idx) => idx < days);
    setWeeklyAchievements(newAchievements);
  };

  const handleToggleDay = (idx: number) => {
    const newAchievements = [...weeklyAchievements];
    newAchievements[idx] = !newAchievements[idx];
    setWeeklyAchievements(newAchievements);
  };

  // Longest consecutive streak
  const calculateLongestStreak = (days: boolean[]) => {
    let maxStreak = 0;
    let currentStreak = 0;
    for (const d of days) {
      if (d) {
        currentStreak++;
        if (currentStreak > maxStreak) {
          maxStreak = currentStreak;
        }
      } else {
        currentStreak = 0;
      }
    }
    return maxStreak;
  };

  // Current active consecutive streak (counting backwards from latest day)
  const calculateCurrentStreak = (days: boolean[]) => {
    let currentStreak = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i]) {
        currentStreak++;
      } else {
        break;
      }
    }
    // If today's goal is met, add 1 to current streak!
    const todayMet = stats.stepsCompleted >= stats.stepsGoal;
    if (todayMet) {
      currentStreak++;
    }
    return currentStreak;
  };

  const longestStreak = calculateLongestStreak(weeklyAchievements);
  const currentStreak = calculateCurrentStreak(weeklyAchievements);

  const currentActivity = ACTIVITIES.find((a) => a.id === selectedActivity) || ACTIVITIES[0];

  // Live stride length calculations
  // Average stride length is roughly 41.5% of height for men, 41.3% for women
  const isFemale = profile.gender?.toLowerCase() === "female";
  const strideFactor = isFemale ? 0.413 : 0.415;
  const estimatedStrideLengthCm = Math.round(customHeight * strideFactor); // in cm
  const estimatedStrideLengthM = estimatedStrideLengthCm / 100; // in meters

  // Calculations
  const calculatedSteps = Math.round(currentActivity.stepsPerMin * duration);
  
  // Calorie burn: MET * 3.5 * weight_kg / 200 * duration_mins
  const calculatedCaloriesBurned = Math.round(currentActivity.met * 3.5 * customWeight / 200 * duration);
  
  // Distance: steps * stride length / 1000 to get km
  const calculatedDistanceKm = Number(((calculatedSteps * estimatedStrideLengthM) / 1000).toFixed(2));

  // Filter activities
  const filteredActivities = ACTIVITIES.filter(
    (act) => categoryFilter === "All" || act.category === categoryFilter
  );

  // Recalculate 100-point Health Score symmetrically
  const recalculateScore = (newStats: DailyHealthStats) => {
    let rawScore = 100;

    // 1. Calorie Penalty
    const calDiff = Math.abs(newStats.caloriesConsumed - newStats.caloriesGoal);
    if (calDiff > 300) {
      rawScore -= Math.min(15, Math.round((calDiff - 300) / 30));
    }

    // 2. Sugar Penalty
    if (newStats.sugarConsumed > newStats.sugarGoal) {
      rawScore -= Math.min(20, Math.round((newStats.sugarConsumed - newStats.sugarGoal) * 2));
    }

    // 3. Protein Ratio
    const protRatio = newStats.proteinConsumed / newStats.proteinGoal;
    if (protRatio < 0.8) {
      rawScore -= Math.round((1 - protRatio) * 15);
    } else if (protRatio >= 1.0) {
      rawScore += 3;
    }

    // 4. Water Ratio
    const waterRatio = newStats.waterConsumed / newStats.waterGoal;
    if (waterRatio < 0.8) {
      rawScore -= Math.round((1 - waterRatio) * 15);
    }

    // 5. Steps Ratio
    const stepsRatio = newStats.stepsCompleted / newStats.stepsGoal;
    if (stepsRatio < 0.8) {
      rawScore -= Math.round((1 - stepsRatio) * 15);
    } else if (stepsRatio >= 1.0) {
      rawScore += 5; // Extra bonus for walking champion
    }

    // 6. Sleep Ratio
    const sleepRatio = newStats.sleepDuration / newStats.sleepGoal;
    if (sleepRatio < 0.8) {
      rawScore -= Math.round((1 - sleepRatio) * 10);
    }

    // 7. Junk food penalty
    if (newStats.junkFoods.length > 0) {
      rawScore -= (newStats.junkFoods.length * 5);
    }

    return Math.max(30, Math.min(100, rawScore));
  };

  const handleLogToDashboard = () => {
    const updatedStats: DailyHealthStats = {
      ...stats,
      stepsCompleted: Math.min(30000, stats.stepsCompleted + calculatedSteps),
      exerciseMinutes: Math.min(360, stats.exerciseMinutes + duration),
    };

    // Calculate updated score
    updatedStats.score = recalculateScore(updatedStats);

    onUpdateStats(updatedStats);

    setSuccessMessage(
      `Logged +${calculatedSteps.toLocaleString()} steps and +${duration} mins of active exercise successfully!`
    );

    setTimeout(() => {
      setSuccessMessage(null);
    }, 4000);
  };

  const handleResetParameters = () => {
    setDuration(30);
    setCustomWeight(profile.weight || 79.4);
    setCustomHeight(profile.height || 175);
    setSelectedActivity("brisk_walk");
  };

  const handleApplyGoalAdjustment = (newGoal: number) => {
    const updatedStats: DailyHealthStats = {
      ...stats,
      stepsGoal: newGoal,
    };
    // Recalculate health score dynamically
    updatedStats.score = recalculateScore(updatedStats);
    onUpdateStats(updatedStats);
    
    setSuccessMessage(
      `🎉 Success! Your daily step goal has been dynamically adjusted to ${newGoal.toLocaleString()} steps (+5% increase applied)!`
    );
    setTimeout(() => {
      setSuccessMessage(null);
    }, 5000);
  };

  const getVibrationRate = (type: string) => {
    switch (type) {
      case "motorcycle": return 18;
      case "bus": return 10;
      case "train": return 3;
      case "car":
      default: return 6;
    }
  };

  const calculatedVibrationSteps = deductionType === "auto" 
    ? Math.round(drivingMinutes * getVibrationRate(vehicleType))
    : manualDeduction;

  const handleDeductVehicleSteps = () => {
    const stepsToSubtract = Math.min(stats.stepsCompleted, calculatedVibrationSteps);
    if (stepsToSubtract <= 0) {
      setSuccessMessage("No steps accumulated to filter out yet.");
      setTimeout(() => setSuccessMessage(null), 3000);
      return;
    }

    const updatedStats: DailyHealthStats = {
      ...stats,
      stepsCompleted: Math.max(0, stats.stepsCompleted - stepsToSubtract)
    };
    updatedStats.score = recalculateScore(updatedStats);
    onUpdateStats(updatedStats);

    setSuccessMessage(
      `🚗 Excluded ${stepsToSubtract.toLocaleString()} fake steps caused by driving your ${vehicleType}! Steps count now only represents actual walking.`
    );
    setTimeout(() => {
      setSuccessMessage(null);
    }, 6000);
  };

  const currentProgressPercent = Math.min(100, Math.round((stats.stepsCompleted / stats.stepsGoal) * 100));

  return (
    <div className="space-y-6" id="steps-calculator-container">
      {/* Overview Card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-1.5 mb-2">
          <Footprints className="w-5 h-5 text-emerald-500 animate-bounce" />
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Active Step Convertor</span>
        </div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Activity-to-Steps Calculator</h2>
        <p className="text-slate-400 text-xs mt-0.5">
          Convert running, cycling, swimming, yoga, or daily cleaning chores into exact equivalent steps and metabolic energy burn.
        </p>
      </div>

      {successMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl flex items-center gap-2.5 font-bold text-xs shadow-xs"
          id="steps-success-banner"
        >
          <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </motion.div>
      )}

      {/* Main interactive grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Interactive Calculator Form */}
        <div className="lg:col-span-8 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6" id="steps-left-panel">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-extrabold text-slate-800 text-sm md:text-base">1. Select Activity</h3>
              
              {/* Category selector pills */}
              <div className="flex gap-1 bg-slate-50 p-0.5 rounded-xl border border-slate-100">
                {(["All", "Walk/Run", "Sports", "Daily Chores"] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                      categoryFilter === cat
                        ? "bg-white text-slate-800 shadow-xs border border-slate-100"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                    id={`activity-filter-${cat.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* List block */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5" id="activities-button-grid">
              {filteredActivities.map((act) => (
                <button
                  key={act.id}
                  onClick={() => setSelectedActivity(act.id)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between h-24 ${
                    selectedActivity === act.id
                      ? "border-emerald-500 bg-emerald-50/20 shadow-xs"
                      : "border-slate-100 hover:border-slate-200 bg-slate-50/50"
                  }`}
                  id={`activity-btn-${act.id}`}
                >
                  <span className="text-2xl">{act.emoji}</span>
                  <div>
                    <div className="text-xs font-bold text-slate-800 line-clamp-1">{act.name}</div>
                    <div className="text-[9px] text-slate-400 mt-0.5 font-semibold font-mono">
                      {act.stepsPerMin} steps/min
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Time slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-4 h-4 text-emerald-500" />
                Duration (Minutes)
              </label>
              <span className="text-lg font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-xl">
                {duration} mins
              </span>
            </div>
            
            <input
              type="range"
              min="1"
              max="180"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              id="steps-duration-slider"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-bold font-mono">
              <span>1 min</span>
              <span>60 mins (1 hour)</span>
              <span>120 mins (2 hours)</span>
              <span>180 mins (3 hours)</span>
            </div>
          </div>

          {/* Stride Height and Weight fine-tuning */}
          <div className="border-t border-slate-50 pt-5">
            <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-slate-400" />
              Tune Your Biometrics
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Body Weight (kg)
                </label>
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                  <Scale className="w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    value={customWeight}
                    onChange={(e) => setCustomWeight(Number(e.target.value))}
                    className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
                    id="steps-custom-weight"
                  />
                  <span className="text-[10px] font-bold text-slate-400">kg</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Body Height (cm)
                </label>
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                  <TrendingUp className="w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    value={customHeight}
                    onChange={(e) => setCustomHeight(Number(e.target.value))}
                    className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
                    id="steps-custom-height"
                  />
                  <span className="text-[10px] font-bold text-slate-400">cm</span>
                </div>
              </div>
            </div>
          </div>

          {/* 🚗 Road Bump / Vehicle Steps Filter */}
          <div className="border-t border-slate-100 pt-5 space-y-4">
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 rounded-3xl p-5">
              <div className="flex items-start gap-2.5">
                <span className="text-2xl mt-0.5">🚗</span>
                <div>
                  <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">
                    Vehicle Driving Steps Filter
                  </h4>
                  <p className="text-[11px] text-slate-500 font-medium leading-normal mt-0.5">
                    Your smartphone or smartwatch counts fake steps due to road vibrations while driving. Use this filter to exclude phantom vehicle steps from your walk count!
                  </p>
                </div>
              </div>

              {/* Form elements for calculating vehicle vibrations */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Filter Method
                  </span>
                  <div className="flex gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setDeductionType("auto")}
                      className={`flex-1 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                        deductionType === "auto" ? "bg-amber-100 text-amber-800" : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      🤖 Auto Estimate
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeductionType("manual")}
                      className={`flex-1 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                        deductionType === "manual" ? "bg-amber-100 text-amber-800" : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      ✏️ Manual
                    </button>
                  </div>
                </div>

                {deductionType === "auto" ? (
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Vehicle Type
                    </span>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value as any)}
                      className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none"
                    >
                      <option value="car">🚗 Car / Commuter SUV (~6 steps/min)</option>
                      <option value="motorcycle">🏍️ Motorcycle / Bike (~18 steps/min)</option>
                      <option value="bus">🚌 Public Bus / Coach (~10 steps/min)</option>
                      <option value="train">🚇 Metro / Train (~3 steps/min)</option>
                    </select>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Steps to Subtract
                    </span>
                    <input
                      type="number"
                      value={manualDeduction}
                      onChange={(e) => setManualDeduction(Math.max(1, Number(e.target.value)))}
                      className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {deductionType === "auto" && (
                <div className="mt-3 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <span>Commute Duration (Minutes)</span>
                    <span className="text-amber-700 bg-amber-100/50 px-2 py-0.5 rounded-md font-mono">
                      {drivingMinutes} mins
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="180"
                    step="5"
                    value={drivingMinutes}
                    onChange={(e) => setDrivingMinutes(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                </div>
              )}

              <div className="mt-4 pt-3.5 border-t border-amber-200/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-[10px] font-black text-slate-500">
                  Estimated fake steps to remove: <span className="text-amber-700 font-extrabold font-mono">-{calculatedVibrationSteps} steps</span>
                </div>
                <button
                  type="button"
                  onClick={handleDeductVehicleSteps}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black rounded-xl transition-all shadow-sm shrink-0 uppercase tracking-wider cursor-pointer"
                >
                  Subtract Vehicle Steps
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Live Results Panel */}
        <div className="lg:col-span-4 space-y-6" id="steps-right-panel">
          
          {/* Main Calculation Outputs Display */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-md border border-slate-800 relative overflow-hidden flex flex-col justify-between min-h-[350px]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl" />
            
            <div className="flex justify-between items-center">
              <span className="px-2.5 py-1 text-[9px] font-bold bg-white/10 text-emerald-400 border border-white/5 rounded-full uppercase tracking-wider">
                Interactive Conversion Output
              </span>
              <button
                onClick={handleResetParameters}
                className="p-1.5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg transition-all"
                title="Reset Parameters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Calculations Blocks */}
            <div className="my-6 space-y-6">
              <div className="text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Equivalent Steps</span>
                <span className="text-4xl font-black text-emerald-400 mt-1 block">
                  +{calculatedSteps.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  ({duration} mins × {currentActivity.stepsPerMin} pace)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-center">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Calorie Burn</span>
                  <span className="text-lg font-extrabold text-white mt-1 block flex items-center justify-center gap-1 text-orange-400">
                    <Flame className="w-4 h-4 fill-current text-orange-400" />
                    {calculatedCaloriesBurned} kcal
                  </span>
                </div>

                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Est. Distance</span>
                  <span className="text-lg font-extrabold text-white mt-1 block flex items-center justify-center gap-1 text-blue-400">
                    <Compass className="w-4 h-4 text-blue-400" />
                    {calculatedDistanceKm} km
                  </span>
                </div>
              </div>
            </div>

            {/* Action submit button */}
            <button
              onClick={handleLogToDashboard}
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-black rounded-2xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer text-xs uppercase tracking-wider"
              id="log-activity-steps-btn"
            >
              <Plus className="w-4 h-4" />
              <span>Log Session to Dashboard</span>
            </button>
          </div>

          {/* Dynamic Daily Progress Wheel */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">
              Today's Step Progress
            </h4>

            <div className="flex items-center gap-4">
              {/* Responsive Mini Progress Circle */}
              <div className="relative w-16 h-16 shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-emerald-500"
                    strokeWidth="3.5"
                    strokeDasharray={`${currentProgressPercent}, 100`}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[10px] font-black text-slate-800">{currentProgressPercent}%</span>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-800">
                  {stats.stepsCompleted.toLocaleString()} / {stats.stepsGoal.toLocaleString()} Steps
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                  {stats.stepsCompleted >= stats.stepsGoal
                    ? "🎉 Congratulations! Daily steps target is fully unlocked!"
                    : `Keep going! You need ${Math.max(0, stats.stepsGoal - stats.stepsCompleted).toLocaleString()} more steps today.`}
                </p>
              </div>
            </div>
          </div>

          {/* Goal Success Streak Card */}
          <div className="bg-gradient-to-br from-amber-50/40 to-orange-50/40 border border-amber-100 rounded-3xl p-5 shadow-sm space-y-4 relative overflow-hidden" id="goal-success-streak-card">
            {/* Ambient Background decoration */}
            <div className="absolute -right-6 -bottom-6 w-20 h-20 bg-amber-500/10 rounded-full blur-xl" />
            
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest block">Consistency Badge</span>
                <h4 className="font-extrabold text-slate-800 text-sm mt-0.5">Goal Success Streak</h4>
              </div>
              
              {/* Flame Badge */}
              <div className="bg-amber-100/80 border border-amber-200 text-amber-600 px-2.5 py-1 rounded-xl flex items-center gap-1 font-black text-xs animate-bounce" style={{ animationDuration: '3s' }}>
                <Flame className="w-4 h-4 fill-amber-500 text-amber-500 animate-pulse" />
                <span>{currentStreak} Day{currentStreak === 1 ? "" : "s"}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-white/85 border border-amber-100/50 p-3.5 rounded-2xl relative z-10">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Current Active Streak</span>
                <span className="text-xl font-black text-slate-800 mt-0.5 block flex items-baseline gap-1">
                  {currentStreak}
                  <span className="text-[10px] text-slate-400 font-bold">days</span>
                </span>
              </div>
              
              <div className="border-l border-slate-100 pl-4">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Longest Streak</span>
                <span className="text-xl font-black text-slate-800 mt-0.5 block flex items-baseline gap-1">
                  {longestStreak}
                  <span className="text-[10px] text-slate-400 font-bold">days</span>
                </span>
              </div>
            </div>

            {/* Micro visual progress line or streak fire animation */}
            <div className="space-y-1.5 relative z-10">
              <div className="flex justify-between text-[9px] font-bold text-slate-400">
                <span>Streak Consistency Level</span>
                <span className="text-amber-600 font-extrabold">
                  {currentStreak >= 7 ? "🏆 Walk Champion" : currentStreak >= 5 ? "🔥 Super Active" : currentStreak >= 3 ? "⚡ Rising Routine" : "🌱 Base Habit"}
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (currentStreak / 7) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 leading-normal mt-1">
                {currentStreak === 0 
                  ? "🌱 Complete today's target to initiate your consistency streak!"
                  : currentStreak >= 7
                  ? "🔥 Sensational! You've unlocked the legendary 7-day walk streak!"
                  : `🔥 Keep walking! Maintain your target tomorrow to extend your streak to ${currentStreak + 1} days.`}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Dynamic Weekly Step Goal Optimizer */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 animate-fade-in" id="weekly-goal-optimizer-section">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-50 pb-5">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Trophy className="w-5 h-5 text-amber-500 animate-pulse" />
              <span className="text-xs font-black text-amber-600 uppercase tracking-widest">Adaptive Target Optimization</span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 tracking-tight">Weekly Step Target Auto-Optimizer</h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Based on your goal-achievement rate, our system dynamically computes if you're ready for a 5% target increase.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-2xl p-2 shrink-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">Simulate Week Hits:</span>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((days) => (
                <button
                  key={days}
                  onClick={() => handleSetDaysHitLastWeek(days)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                    daysHitLastWeek === days
                      ? "bg-amber-500 text-slate-900 shadow-xs"
                      : "bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-100"
                  }`}
                  id={`simulate-days-${days}`}
                  title={`${days} days completed out of 7`}
                >
                  {days}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visual Week Calendar Grid showing current performance */}
        <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-indigo-500" />
              Simulated Week Performance Log
            </span>
            <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md flex items-center gap-1 animate-pulse">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block"></span>
              {daysHitLastWeek} / 7 Days Met Goal ({(daysHitLastWeek / 7 * 100).toFixed(0)}%)
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, idx) => {
              // Mark days as hit based on simulated daysHitLastWeek starting from Sun (idx 0)
              const isHit = weeklyAchievements[idx];
              return (
                <button
                  key={day}
                  onClick={() => handleToggleDay(idx)}
                  className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer select-none hover:shadow-xs group ${
                    isHit
                      ? "bg-emerald-50/30 border-emerald-200 text-emerald-800 hover:bg-emerald-50/50"
                      : "bg-slate-100/50 border-slate-200 text-slate-400 hover:bg-slate-100"
                  }`}
                  id={`toggle-calendar-day-${day.toLowerCase()}`}
                  title={`Click to toggle goal achievement for ${day}`}
                >
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 group-hover:text-slate-600 transition-colors">{day}</span>
                  <div className="flex justify-center">
                    {isHit ? (
                      <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-50 group-hover:scale-110 transition-transform" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-slate-300 border-dashed group-hover:border-slate-400 group-hover:scale-110 transition-transform" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Recommendation Box */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          
          {/* Card Left: Recommendations & Text */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            {daysHitLastWeek >= 5 ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black uppercase px-2.5 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '3s' }} /> High Consistency Detected (+5% Suggestion)
                </div>
                <h4 className="text-base font-extrabold text-slate-800">Ready for the Next Level! 🚀</h4>
                <p className="text-slate-500 text-xs leading-relaxed">
                  Amazing effort! You consistently met your daily step goals on <strong className="text-slate-850">{daysHitLastWeek}/7 days</strong> of the simulated week. 
                  Increasing your target by <strong className="text-emerald-600">5% (+{Math.round(stats.stepsGoal * 0.05).toLocaleString()} steps)</strong> will safely boost your endurance, metabolic rate, and improve heart resilience.
                </p>
              </div>
            ) : daysHitLastWeek >= 3 ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-black uppercase px-2.5 py-1 rounded-full">
                  <Activity className="w-3.5 h-3.5" /> Moderate Consistency Detected
                </div>
                <h4 className="text-base font-extrabold text-slate-800">Steady Progress, Stay the Course! 🧘</h4>
                <p className="text-slate-500 text-xs leading-relaxed">
                  You hit your targets on <strong className="text-slate-850">{daysHitLastWeek}/7 days</strong> last week. You are building healthy routines. 
                  We recommend maintaining your target of <strong className="text-slate-850">{stats.stepsGoal.toLocaleString()} steps</strong> to solidify habits. 
                  However, if you feel ready for a challenge, you can still accept the 5% target increase to push yourself!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-black uppercase px-2.5 py-1 rounded-full">
                  <Heart className="w-3.5 h-3.5" /> Focus on Building Consistency
                </div>
                <h4 className="text-base font-extrabold text-slate-800">Focus on the Routine First 🌱</h4>
                <p className="text-slate-500 text-xs leading-relaxed">
                  You hit your targets on <strong className="text-slate-850">{daysHitLastWeek}/7 days</strong> last week. It is best to stick to your current target of <strong className="text-slate-850">{stats.stepsGoal.toLocaleString()} steps</strong>. 
                  Try hitting this target at least 5 times a week consistently before stepping up your goal to avoid burnouts.
                </p>
              </div>
            )}

            <div className="text-[10px] text-slate-400 leading-normal flex items-center gap-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <Info className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>According to fitness physiology guidelines, a 5% weekly increase is the optimal load expansion rate to build lung capacity without putting stress on joints.</span>
            </div>
          </div>

          {/* Card Right: Live Goal Adjustment Panel */}
          <div className="md:col-span-5 bg-gradient-to-br from-indigo-50/60 to-purple-50/60 border border-indigo-100 rounded-2xl p-5 flex flex-col justify-between text-center min-h-[220px]">
            <div>
              <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest block">Step Target Shift</span>
              
              <div className="flex items-center justify-center gap-3 my-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Current</span>
                  <span className="text-sm font-extrabold text-slate-600 font-mono block">
                    {stats.stepsGoal.toLocaleString()}
                  </span>
                </div>
                
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-extrabold">
                  →
                </div>

                <div>
                  <span className="text-[10px] font-bold text-indigo-600 block uppercase">New Recommended</span>
                  <span className="text-lg font-black text-indigo-600 font-mono block">
                    {Math.round(stats.stepsGoal * 1.05).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="text-[10px] text-indigo-500 font-bold bg-white/80 border border-indigo-100/50 py-1.5 px-3 rounded-xl inline-block">
                📈 Safely Step-Up Target by +5% (+{Math.round(stats.stepsGoal * 0.05).toLocaleString()} steps/day)
              </div>
            </div>

            <button
              onClick={() => handleApplyGoalAdjustment(Math.round(stats.stepsGoal * 1.05))}
              disabled={daysHitLastWeek < 3}
              className={`w-full mt-4 py-3 font-bold rounded-xl flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider transition-all cursor-pointer ${
                daysHitLastWeek >= 3
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/15"
                  : "bg-slate-200 text-slate-400 border border-slate-300/30 cursor-not-allowed"
              }`}
              id="accept-step-goal-btn"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Accept & Update Goal</span>
            </button>
            
            {daysHitLastWeek < 3 && (
              <span className="text-[9px] text-amber-600 font-bold block mt-1.5">
                🔒 Locked until you simulate at least 3 consistent days
              </span>
            )}
          </div>

        </div>
      </div>

      {/* Pedometer & Stride Length Advisor */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
          <Info className="w-4.5 h-4.5 text-slate-400" />
          Pedometer Conversion & Biometric Science
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <h4 className="font-bold text-slate-700 mb-1">📐 Stride Length Estimate</h4>
            <p className="text-slate-500 leading-normal">
              Based on your height of {customHeight} cm and biological factors, your estimated average walking stride length is <span className="font-bold text-slate-800">{estimatedStrideLengthCm} cm</span>.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <h4 className="font-bold text-slate-700 mb-1">🔥 What is MET value?</h4>
            <p className="text-slate-500 leading-normal">
              Metabolic Equivalent of Task (MET) determines physical exertion intensity. Power walking ({currentActivity.met} MET) burns energy faster than casual walking.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <h4 className="font-bold text-slate-700 mb-1">🧬 Steps Equivalence Formula</h4>
            <p className="text-slate-500 leading-normal">
              Activities without linear movement (like Yoga or Housework) are calculated using proven cardio MET equivalent benchmarks to accurately represent steps.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
