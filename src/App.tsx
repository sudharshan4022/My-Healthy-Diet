import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  LayoutDashboard,
  Camera,
  LineChart,
  MessageSquare,
  UtensilsCrossed,
  Award,
  BookOpen,
  User,
  Settings,
  Bell,
  LogOut,
  Moon,
  ChevronRight,
  ShieldCheck,
  Footprints,
  Mic,
  Droplet
} from "lucide-react";
import { UserProfile, DailyHealthStats, ChartDataPoint, LoggedMeal } from "./types";

// Import custom modular components
import ProfileSetup from "./components/ProfileSetup";
import Dashboard from "./components/Dashboard";
import FoodScanner from "./components/FoodScanner";
import AnalyticsCharts from "./components/AnalyticsCharts";
import MealPlanner from "./components/MealPlanner";
import AICoachChat from "./components/AICoachChat";
import AchievementsList from "./components/AchievementsList";
import FoodDatabase from "./components/FoodDatabase";
import DailyReportView from "./components/DailyReportView";
import StepsCalculator from "./components/StepsCalculator";
import LoginScreen from "./components/LoginScreen";
import VoiceAgentSudha from "./components/VoiceAgentSudha";
import WaterLog from "./components/WaterLog";
import TimedReminders, { ReminderItem } from "./components/TimedReminders";

// Hardcoded 7-day and 30-day mock data to pre-populate Power BI-style charts beautifully
const generateMockChartData = (): ChartDataPoint[] => {
  const dates = ["Jun 20", "Jun 21", "Jun 22", "Jun 23", "Jun 24", "Jun 25", "Jun 26"];
  const weights = [80.2, 80.0, 79.9, 79.8, 79.6, 79.5, 79.4];
  const stepsList = [8450, 11200, 9300, 10450, 7800, 9900, 8450];
  const sleepList = [7.75, 8.0, 6.5, 7.25, 8.5, 7.5, 7.75];
  const waterList = [2.5, 3.2, 2.8, 3.0, 2.5, 3.1, 2.5];
  const proteinList = [122, 145, 110, 130, 95, 128, 122];
  const carbList = [230, 210, 260, 240, 280, 220, 230];
  const fatList = [55, 62, 50, 58, 65, 52, 55];
  const sugarList = [42, 28, 35, 30, 48, 25, 42];

  return dates.map((date, idx) => ({
    date,
    calories: idx === 6 ? 2015 : Math.round(proteinList[idx] * 4 + carbList[idx] * 4 + fatList[idx] * 9 + sugarList[idx] * 4),
    caloriesTarget: 2200,
    weight: weights[idx],
    water: waterList[idx],
    steps: stepsList[idx],
    sleep: sleepList[idx],
    protein: proteinList[idx],
    carbs: carbList[idx],
    fat: fatList[idx],
    sugar: sugarList[idx],
  }));
};

const INITIAL_PROFILE: UserProfile = {
  name: "",
  age: 26,
  gender: "Male",
  height: 175,
  weight: 79.4,
  goal: "Weight Loss",
  activity: "Moderate",
  dietType: "Vegetarian",
};

const INITIAL_STATS: DailyHealthStats = {
  score: 92,
  caloriesGoal: 2200,
  caloriesConsumed: 2015,
  proteinGoal: 140,
  proteinConsumed: 122,
  carbsGoal: 250,
  carbsConsumed: 230,
  fatsGoal: 60,
  fatsConsumed: 55,
  sugarGoal: 35,
  sugarConsumed: 42,
  waterGoal: 3,
  waterConsumed: 2.5,
  stepsGoal: 10000,
  stepsCompleted: 8450,
  sleepGoal: 8,
  sleepDuration: 7.75,
  fruitsGoal: 3,
  fruitsConsumed: 2,
  vegetablesGoal: 300,
  vegetablesConsumed: 260,
  dryFruitsGoal: 30,
  dryFruitsConsumed: 15,
  junkFoods: ["Pizza slice", "Chocolate chunk"],
  exerciseGoal: 45,
  exerciseMinutes: 38,
  sodiumIntake: "Healthy",
  fiberIntake: "Good",
  potassiumIntake: "Needs Improvement",
};

export default function App() {
  // App states
  const [screen, setScreen] = useState<"splash" | "login" | "profile" | "dashboard">("splash");
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [dailyStats, setDailyStats] = useState<DailyHealthStats>(INITIAL_STATS);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [mealLogs, setMealLogs] = useState<LoggedMeal[]>([]);
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Timed Reminders states
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [activeNotification, setActiveNotification] = useState<ReminderItem | null>(null);

  // Play polite bell or bubble sounds for hydration/meals
  const playPoliteSound = (type: string) => {
    try {
      const isMuted = localStorage.getItem("reminders_sound_enabled") === "false";
      if (isMuted) return;

      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === "water") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch (e) {
      console.error("Audio trigger failed", e);
    }
  };

  // Check active reminders on time
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const now = new Date();
      const currentHrs = String(now.getHours()).padStart(2, "0");
      const currentMins = String(now.getMinutes()).padStart(2, "0");
      const currentTimeString = `${currentHrs}:${currentMins}`;
      const currentDateString = now.toDateString();

      let triggeredAny = false;
      const updatedReminders = reminders.map(reminder => {
        if (
          reminder.active &&
          reminder.time === currentTimeString &&
          reminder.lastTriggeredDate !== currentDateString
        ) {
          setActiveNotification(reminder);
          playPoliteSound(reminder.type);
          triggeredAny = true;
          return { ...reminder, lastTriggeredDate: currentDateString };
        }
        return reminder;
      });

      if (triggeredAny) {
        setReminders(updatedReminders);
        localStorage.setItem("my_reminders_list", JSON.stringify(updatedReminders));
      }
    }, 12000);

    return () => clearInterval(checkInterval);
  }, [reminders]);

  const handleSimulateTrigger = (reminder: ReminderItem) => {
    setActiveNotification(reminder);
    playPoliteSound(reminder.type);
  };

  const handleQuickNotificationAction = (notification: ReminderItem) => {
    if (notification.type === "water") {
      const nextWaterVal = Number((dailyStats.waterConsumed + 0.25).toFixed(2));
      const updated = {
        ...dailyStats,
        waterConsumed: nextWaterVal
      };
      
      let rawScore = 100;
      const calDiff = Math.abs(updated.caloriesConsumed - updated.caloriesGoal);
      if (calDiff > 300) {
        rawScore -= Math.min(15, Math.round((calDiff - 300) / 30));
      }
      if (updated.sugarConsumed > updated.sugarGoal) {
        rawScore -= Math.min(20, Math.round((updated.sugarConsumed - updated.sugarGoal) * 2));
      }
      const protRatio = updated.proteinConsumed / updated.proteinGoal;
      if (protRatio < 0.8) {
        rawScore -= Math.round((1 - protRatio) * 15);
      } else if (protRatio >= 1.0) {
        rawScore += 3;
      }
      const waterRatio = updated.waterConsumed / updated.waterGoal;
      if (waterRatio < 0.8) {
        rawScore -= Math.round((1 - waterRatio) * 15);
      }
      const stepsRatio = updated.stepsCompleted / updated.stepsGoal;
      if (stepsRatio < 0.8) {
        rawScore -= Math.round((1 - stepsRatio) * 15);
      }
      const sleepRatio = updated.sleepDuration / updated.sleepGoal;
      if (sleepRatio < 0.8) {
        rawScore -= Math.round((1 - sleepRatio) * 10);
      }
      if (updated.junkFoods.length > 0) {
        rawScore -= (updated.junkFoods.length * 5);
      }
      updated.score = Math.max(30, Math.min(100, rawScore));

      handleUpdateStats(updated);

      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = "sine";
          osc.frequency.setValueAtTime(600, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        }
      } catch (e) {}

    } else if (notification.type === "fruits") {
      const updated = {
        ...dailyStats,
        fruitsConsumed: Math.min(dailyStats.fruitsGoal + 2, dailyStats.fruitsConsumed + 1)
      };

      let rawScore = 100;
      const calDiff = Math.abs(updated.caloriesConsumed - updated.caloriesGoal);
      if (calDiff > 300) {
        rawScore -= Math.min(15, Math.round((calDiff - 300) / 30));
      }
      if (updated.sugarConsumed > updated.sugarGoal) {
        rawScore -= Math.min(20, Math.round((updated.sugarConsumed - updated.sugarGoal) * 2));
      }
      const protRatio = updated.proteinConsumed / updated.proteinGoal;
      if (protRatio < 0.8) {
        rawScore -= Math.round((1 - protRatio) * 15);
      } else if (protRatio >= 1.0) {
        rawScore += 3;
      }
      const waterRatio = updated.waterConsumed / updated.waterGoal;
      if (waterRatio < 0.8) {
        rawScore -= Math.round((1 - waterRatio) * 15);
      }
      const stepsRatio = updated.stepsCompleted / updated.stepsGoal;
      if (stepsRatio < 0.8) {
        rawScore -= Math.round((1 - stepsRatio) * 15);
      }
      const sleepRatio = updated.sleepDuration / updated.sleepGoal;
      if (sleepRatio < 0.8) {
        rawScore -= Math.round((1 - sleepRatio) * 10);
      }
      if (updated.junkFoods.length > 0) {
        rawScore -= (updated.junkFoods.length * 5);
      }
      updated.score = Math.max(30, Math.min(100, rawScore));

      handleUpdateStats(updated);
    }

    setActiveNotification(null);
  };

  const handleUpdateReminders = (updated: ReminderItem[]) => {
    setReminders(updated);
    localStorage.setItem("my_reminders_list", JSON.stringify(updated));
  };

  // Load state on mount
  useEffect(() => {
    const cachedProfile = localStorage.getItem("my_health_profile");
    const cachedStats = localStorage.getItem("my_health_stats");
    const cachedLogs = localStorage.getItem("my_meal_logs");

    if (cachedProfile) {
      setUserProfile(JSON.parse(cachedProfile));
      setScreen("dashboard");
    }

    if (cachedStats) {
      setDailyStats(JSON.parse(cachedStats));
    }

    if (cachedLogs) {
      setMealLogs(JSON.parse(cachedLogs));
    } else {
      // Pre-fill a small default timeline list
      const defaultLogs: LoggedMeal[] = [
        {
          id: "log_1",
          mealType: "Breakfast",
          name: "Oatmeal with Almonds",
          calories: 320,
          protein: 12,
          fat: 8,
          carbs: 45,
          sugar: 12,
          timestamp: "08:15 AM",
        },
        {
          id: "log_2",
          mealType: "Lunch",
          name: "Roti with Dal Tadka",
          calories: 520,
          protein: 18,
          fat: 12,
          carbs: 78,
          sugar: 2,
          timestamp: "01:30 PM",
        },
      ];
      setMealLogs(defaultLogs);
    }

    const cachedReminders = localStorage.getItem("my_reminders_list");
    if (cachedReminders) {
      try {
        setReminders(JSON.parse(cachedReminders));
      } catch (e) {
        console.error("Error parsing cached reminders", e);
      }
    } else {
      const DEFAULT_REMINDERS: ReminderItem[] = [
        {
          id: "rem_1",
          type: "water",
          label: "🌅 Wake up Hydration",
          time: "08:00",
          active: true,
          message: "💧 Wake-up Hydration Time! Drink a glass of water (250ml) to ignite your metabolism.",
          lastTriggeredDate: null
        },
        {
          id: "rem_2",
          type: "food",
          label: "🍳 Balanced Breakfast",
          time: "08:30",
          active: true,
          message: "🥗 Breakfast Time! Consume complex carbs and lean protein for steady glucose release.",
          lastTriggeredDate: null
        },
        {
          id: "rem_3",
          type: "water",
          label: "🏢 Morning Sip Alert",
          time: "11:00",
          active: true,
          message: "💧 Hydration Check! Drink 250ml of water to maintain high mental stamina.",
          lastTriggeredDate: null
        },
        {
          id: "rem_4",
          type: "fruits",
          label: "🍎 Mid-Day Fruit Snack",
          time: "11:30",
          active: true,
          message: "🍎 Fruit break! Power your day with rich vitamins and antioxidants.",
          lastTriggeredDate: null
        },
        {
          id: "rem_5",
          type: "food",
          label: "🍱 Sustained Energy Lunch",
          time: "13:00",
          active: true,
          message: "🥗 Lunch Hour! Prioritize organic greens, high-fiber, and clean proteins.",
          lastTriggeredDate: null
        },
        {
          id: "rem_6",
          type: "water",
          label: "🥤 Afternoon Hydration Check",
          time: "14:30",
          active: true,
          message: "💧 Grab water! Sip 250ml of clean liquid to fight off the afternoon slump.",
          lastTriggeredDate: null
        },
        {
          id: "rem_7",
          type: "snacks",
          label: "🍿 Nutritious Snack Time",
          time: "16:30",
          active: true,
          message: "🍿 Snack Time! Try dry fruits, nuts, or zero-sugar yogurt to stay full.",
          lastTriggeredDate: null
        },
        {
          id: "rem_8",
          type: "water",
          label: "🌇 Dusk Hydration Refill",
          time: "17:30",
          active: true,
          message: "💧 Drink water! Support digestion and recovery with another refreshing glass.",
          lastTriggeredDate: null
        },
        {
          id: "rem_9",
          type: "dinner",
          label: "🍲 Lightweight Dinner",
          time: "19:30",
          active: true,
          message: "🍲 Dinner Time! Have a light, digestible meal high in protein and clean fibers.",
          lastTriggeredDate: null
        }
      ];
      setReminders(DEFAULT_REMINDERS);
      localStorage.setItem("my_reminders_list", JSON.stringify(DEFAULT_REMINDERS));
    }

    setChartData(generateMockChartData());
  }, []);

  // Sync profile edits to persistence
  const handleSaveProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    localStorage.setItem("my_health_profile", JSON.stringify(profile));

    // Recalculate base stats depending on user goal
    const calculatedStats = { ...dailyStats };
    if (profile.goal === "Weight Loss") {
      calculatedStats.caloriesGoal = 1800;
      calculatedStats.proteinGoal = 130;
      calculatedStats.carbsGoal = 190;
      calculatedStats.fatsGoal = 50;
    } else if (profile.goal === "Muscle Gain") {
      calculatedStats.caloriesGoal = 2600;
      calculatedStats.proteinGoal = 160;
      calculatedStats.carbsGoal = 320;
      calculatedStats.fatsGoal = 70;
    } else {
      calculatedStats.caloriesGoal = 2200;
      calculatedStats.proteinGoal = 140;
      calculatedStats.carbsGoal = 250;
      calculatedStats.fatsGoal = 60;
    }

    setDailyStats(calculatedStats);
    localStorage.setItem("my_health_stats", JSON.stringify(calculatedStats));
    setScreen("dashboard");
  };

  const handleUpdateStats = (newStats: DailyHealthStats) => {
    setDailyStats(newStats);
    localStorage.setItem("my_health_stats", JSON.stringify(newStats));
  };

  const handleAddMealLog = (newMeal: LoggedMeal) => {
    const updated = [newMeal, ...mealLogs];
    setMealLogs(updated);
    localStorage.setItem("my_meal_logs", JSON.stringify(updated));
  };

  const handleLogout = () => {
    localStorage.clear();
    setUserProfile(INITIAL_PROFILE);
    setDailyStats(INITIAL_STATS);
    setScreen("splash");
    setActiveTab("dashboard");
  };

  // Navigations sidebar tabs list
  const sidebarTabs = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "water_log", label: "Water Log", icon: Droplet },
    { id: "reminders", label: "Timed Reminders", icon: Bell },
    { id: "steps_calc", label: "Steps Calculator", icon: Footprints },
    { id: "scanner", label: "AI Food Scanner", icon: Camera },
    { id: "analytics", label: "Power BI Charts", icon: LineChart },
    { id: "coach", label: "Coach Aria Chat", icon: MessageSquare },
    { id: "voice_agent", label: "Voice Agent Sudha", icon: Mic },
    { id: "planner", label: "AI Meal Planner", icon: UtensilsCrossed },
    { id: "database", label: "Food Database", icon: BookOpen },
    { id: "achievements", label: "Achievements", icon: Award },
    { id: "report", label: "8:30 PM Report", icon: Moon },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans" id="applet-main-canvas">
      {/* Global Real-time Reminders Toast Notification */}
      <AnimatePresence>
        {activeNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 max-w-md w-[92%] z-50 p-4 bg-slate-900 border border-slate-800 text-white rounded-3xl shadow-2xl flex flex-col gap-3"
            id="active-reminder-notification-card"
          >
            <div className="flex gap-3 items-start">
              <span className="w-9 h-9 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center text-lg shrink-0">
                {activeNotification.type === "water" ? "💧" : activeNotification.type === "fruits" ? "🍎" : "🔔"}
              </span>
              <div className="flex-1 min-w-0">
                <span className="block text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest leading-none">
                  Live Biometrics Alarm
                </span>
                <h4 className="text-sm font-black text-slate-100 mt-1 leading-snug">
                  {activeNotification.label}
                </h4>
                <p className="text-[11px] text-slate-300 font-medium leading-relaxed mt-1.5">
                  {activeNotification.message}
                </p>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-1 border-t border-slate-800/60 mt-1">
              <button
                type="button"
                onClick={() => setActiveNotification(null)}
                className="px-3.5 py-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-[10px] font-black rounded-lg uppercase tracking-wider transition-all cursor-pointer"
              >
                Dismiss
              </button>
              
              {activeNotification.type === "water" && (
                <button
                  type="button"
                  onClick={() => handleQuickNotificationAction(activeNotification)}
                  className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 text-[10px] font-black rounded-lg uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                >
                  🥛 Log 250ml
                </button>
              )}

              {activeNotification.type === "fruits" && (
                <button
                  type="button"
                  onClick={() => handleQuickNotificationAction(activeNotification)}
                  className="px-4 py-1.5 bg-rose-500 hover:bg-rose-600 text-slate-950 text-[10px] font-black rounded-lg uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                >
                  🍎 Eat Fruit (+1)
                </button>
              )}

              {activeNotification.type !== "water" && activeNotification.type !== "fruits" && (
                <button
                  type="button"
                  onClick={() => setActiveNotification(null)}
                  className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-[10px] font-black rounded-lg uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                >
                  ✅ Done
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        
        {/* SCREEN 1: SPLASH SCREEN */}
        {screen === "splash" && (
          <motion.div
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex flex-col items-center justify-center bg-slate-900 text-white p-6 z-50 text-center"
            id="splash-screen"
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl" />

            <div className="mb-6 relative">
              <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20 animate-pulse">
                <Sparkles className="w-10 h-10 text-slate-950" />
              </div>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight">My Healthy Diet</h1>
            <p className="text-emerald-400 font-bold text-sm uppercase tracking-widest mt-2">
              AI Daily Health Coach
            </p>
            <p className="text-slate-400 mt-4 text-xs max-w-sm leading-relaxed">
              Dissect meals, compute glycemic load and receive a daily 8:30 PM executive Power BI health report.
            </p>

            <button
              onClick={() => setScreen("login")}
              className="mt-8 px-8 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold rounded-2xl transition-all shadow-md shadow-emerald-500/20 flex items-center gap-2 cursor-pointer"
              id="splash-get-started-btn"
            >
              <span>Get Started</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* SCREEN 2: LOGIN SCREEN */}
        {screen === "login" && (
          <motion.div
            key="login"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-slate-900 p-6 z-50 overflow-y-auto"
            id="login-screen"
          >
            <LoginScreen onSuccess={() => setScreen("profile")} />
          </motion.div>
        )}

        {/* SCREEN 3: BIOMETRIC PROFILE SETUP */}
        {screen === "profile" && (
          <div className="min-h-screen bg-slate-50 py-12 px-4 flex items-center justify-center" id="profile-setup-screen">
            <ProfileSetup initialProfile={userProfile} onSave={handleSaveProfile} />
          </div>
        )}

        {/* SCREEN 4: CORE WELLNESS DASHBOARD APP WITH NAVIGATIONS */}
        {screen === "dashboard" && (
          <div className="min-h-screen flex flex-col md:flex-row" id="core-application-dashboard">
            
            {/* Sidebar Navigation */}
            <aside className="w-full md:w-64 bg-slate-900 text-white border-r border-slate-800 shrink-0 flex flex-col justify-between" id="applet-sidebar">
              <div>
                <div className="p-6 border-b border-slate-800 flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center font-black text-slate-950">
                    <Sparkles className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h1 className="font-extrabold text-sm tracking-tight">My Healthy Diet</h1>
                    <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Aria AI Coach</span>
                  </div>
                </div>

                <nav className="p-4 space-y-1">
                  {sidebarTabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${
                          activeTab === tab.id
                            ? "bg-emerald-500 text-slate-950 font-bold"
                            : "text-slate-400 hover:bg-slate-800 hover:text-white"
                        }`}
                        id={`sidebar-tab-${tab.id}`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{tab.label}</span>
                        {tab.id === "report" && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ml-auto" />
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Footer logout */}
              <div className="p-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center gap-2.5 px-2">
                  <div className="w-7 h-7 bg-emerald-500/10 text-emerald-400 rounded-lg flex items-center justify-center font-bold text-xs uppercase">
                    {userProfile.name ? userProfile.name.charAt(0) : "S"}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-200 truncate">{userProfile.name || "Sudharshan"}</div>
                    <div className="text-[9px] text-slate-500 truncate">{userProfile.goal}</div>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full py-2 bg-slate-800 hover:bg-red-950 hover:text-red-300 text-slate-400 font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                  id="sidebar-logout-btn"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log out Biometrics</span>
                </button>
              </div>
            </aside>

            {/* Core Display canvas with scrollability */}
            <main className="flex-1 overflow-y-auto p-4 md:p-8" id="core-display-container">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {activeTab === "dashboard" && (
                    <Dashboard
                      stats={dailyStats}
                      profile={userProfile}
                      onUpdateStats={handleUpdateStats}
                      onNavigate={setActiveTab}
                    />
                  )}

                  {activeTab === "water_log" && (
                    <WaterLog
                      stats={dailyStats}
                      onUpdateStats={handleUpdateStats}
                    />
                  )}

                  {activeTab === "reminders" && (
                    <TimedReminders
                      stats={dailyStats}
                      onUpdateStats={handleUpdateStats}
                      reminders={reminders}
                      onUpdateReminders={handleUpdateReminders}
                      onSimulateTrigger={handleSimulateTrigger}
                    />
                  )}

                  {activeTab === "steps_calc" && (
                    <StepsCalculator
                      stats={dailyStats}
                      profile={userProfile}
                      onUpdateStats={handleUpdateStats}
                    />
                  )}

                  {activeTab === "scanner" && (
                    <FoodScanner
                      stats={dailyStats}
                      onUpdateStats={handleUpdateStats}
                      onAddMealLog={handleAddMealLog}
                    />
                  )}

                  {activeTab === "analytics" && (
                    <AnalyticsCharts chartData={chartData} />
                  )}

                  {activeTab === "coach" && (
                    <AICoachChat profile={userProfile} />
                  )}

                  {activeTab === "voice_agent" && (
                    <VoiceAgentSudha profile={userProfile} stats={dailyStats} />
                  )}

                  {activeTab === "planner" && (
                    <MealPlanner profile={userProfile} />
                  )}

                  {activeTab === "database" && (
                    <FoodDatabase stats={dailyStats} onUpdateStats={handleUpdateStats} />
                  )}

                  {activeTab === "achievements" && (
                    <AchievementsList stats={dailyStats} />
                  )}

                  {activeTab === "report" && (
                    <DailyReportView stats={dailyStats} profile={userProfile} />
                  )}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
