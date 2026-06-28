import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bell, 
  BellOff, 
  Clock, 
  Droplet, 
  Coffee, 
  Utensils, 
  Check, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Apple, 
  Play, 
  Plus, 
  Trash2, 
  CheckCircle,
  HelpCircle,
  AlertCircle
} from "lucide-react";
import { DailyHealthStats } from "../types";

export interface ReminderItem {
  id: string;
  type: "water" | "food" | "snacks" | "dinner" | "fruits";
  label: string;
  time: string; // 24-hour format "HH:MM"
  active: boolean;
  message: string;
  lastTriggeredDate: string | null;
}

interface TimedRemindersProps {
  stats: DailyHealthStats;
  onUpdateStats: (newStats: DailyHealthStats) => void;
  reminders: ReminderItem[];
  onUpdateReminders: (updated: ReminderItem[]) => void;
  onSimulateTrigger: (reminder: ReminderItem) => void;
}

const DEFAULT_MESSAGES = {
  water: "💧 Time to hydrate! Grab a glass of water (250ml) to keep your metabolism and energy high.",
  food: "🥗 Food time! Enjoy a nutritious, protein-rich meal. Your muscles and brain will thank you.",
  snacks: "🍿 Healthy Snack break! Grab some almonds, walnuts, or Greek yogurt to curb mid-day cravings.",
  fruits: "🍎 Fruit time! A serving of fresh, vitamin-rich fruits is the perfect antioxidant boost.",
  dinner: "🍲 Dinner time! Opt for a light, clean meal high in protein and fiber for better sleep quality."
};

const ICONS = {
  water: Droplet,
  food: Utensils,
  snacks: Coffee,
  fruits: Apple,
  dinner: Utensils
};

const COLORS = {
  water: {
    bg: "bg-cyan-50",
    text: "text-cyan-700",
    border: "border-cyan-100",
    accent: "bg-cyan-500"
  },
  food: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-100",
    accent: "bg-emerald-500"
  },
  snacks: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-100",
    accent: "bg-amber-500"
  },
  fruits: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-100",
    accent: "bg-rose-500"
  },
  dinner: {
    bg: "bg-violet-50",
    text: "text-violet-700",
    border: "border-violet-100",
    accent: "bg-violet-500"
  }
};

export default function TimedReminders({ 
  stats, 
  onUpdateStats, 
  reminders, 
  onUpdateReminders,
  onSimulateTrigger
}: TimedRemindersProps) {
  const [newType, setNewType] = useState<"water" | "food" | "snacks" | "dinner" | "fruits">("water");
  const [newLabel, setNewLabel] = useState("");
  const [newTime, setNewTime] = useState("08:00");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync volume state from local storage
  useEffect(() => {
    const cachedSound = localStorage.getItem("reminders_sound_enabled");
    if (cachedSound !== null) {
      setSoundEnabled(cachedSound === "true");
    }
  }, []);

  const handleToggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    localStorage.setItem("reminders_sound_enabled", String(nextVal));
    triggerSuccess(nextVal ? "🔊 Reminder sounds enabled!" : "🔇 Reminder sounds muted.");
  };

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleToggleReminder = (id: string) => {
    const updated = reminders.map(r => r.id === id ? { ...r, active: !r.active } : r);
    onUpdateReminders(updated);
    const item = updated.find(r => r.id === id);
    if (item) {
      triggerSuccess(`${item.label} ${item.active ? "turned ON" : "turned OFF"}`);
    }
  };

  const handleDeleteReminder = (id: string) => {
    const item = reminders.find(r => r.id === id);
    const updated = reminders.filter(r => r.id !== id);
    onUpdateReminders(updated);
    if (item) {
      triggerSuccess(`Deleted reminder: ${item.label}`);
    }
  };

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTime) return;

    const typeLabel = newType.charAt(0).toUpperCase() + newType.slice(1);
    const finalLabel = newLabel.trim() || `${typeLabel} Reminder`;

    const newReminder: ReminderItem = {
      id: "rem_" + Date.now(),
      type: newType,
      label: finalLabel,
      time: newTime,
      active: true,
      message: DEFAULT_MESSAGES[newType],
      lastTriggeredDate: null
    };

    const updated = [...reminders, newReminder].sort((a, b) => a.time.localeCompare(b.time));
    onUpdateReminders(updated);
    setNewLabel("");
    triggerSuccess(`Successfully scheduled "${finalLabel}" at ${formatTime12h(newTime)}!`);
  };

  // Convert "14:30" to "02:30 PM"
  const formatTime12h = (time24: string) => {
    const [hrs, mins] = time24.split(":");
    const h = parseInt(hrs);
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${String(h12).padStart(2, "0")}:${mins} ${ampm}`;
  };

  // Get countdown string to the next active reminder
  const getNextReminderString = () => {
    const activeReminders = reminders.filter(r => r.active);
    if (activeReminders.length === 0) return "No active reminders scheduled.";

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let nextReminder: ReminderItem | null = null;
    let minDiff = Infinity;

    for (const r of activeReminders) {
      const [hrs, mins] = r.time.split(":");
      let remMinutes = parseInt(hrs) * 60 + parseInt(mins);
      let diff = remMinutes - currentMinutes;
      
      // If reminder time has passed for today, it rolls over to tomorrow
      if (diff <= 0) {
        diff += 24 * 60; // 24 hours
      }

      if (diff < minDiff) {
        minDiff = diff;
        nextReminder = r;
      }
    }

    if (!nextReminder) return "";

    const hrsLeft = Math.floor(minDiff / 60);
    const minsLeft = minDiff % 60;
    
    let timeStr = "";
    if (hrsLeft > 0) timeStr += `${hrsLeft}h `;
    timeStr += `${minsLeft}m`;

    return `Next upcoming alert is "${nextReminder.label}" at ${formatTime12h(nextReminder.time)} (in ${timeStr}).`;
  };

  return (
    <div className="space-y-6" id="timed-reminders-view">
      {/* Title & Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span className="w-9 h-9 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </span>
            Timed Hydration & Meal Reminders
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-0.5">
            Configure alarms for water, breakfast, lunch, healthy snacks, dinner, and fruits to eat on schedule.
          </p>
        </div>

        {/* Global Sound Toggle Controls */}
        <button
          type="button"
          onClick={handleToggleSound}
          className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-[11px] font-black transition-all uppercase tracking-wider cursor-pointer ${
            soundEnabled 
              ? "bg-slate-900 border-slate-900 text-white" 
              : "bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-800"
          }`}
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          {soundEnabled ? "Sounds Enabled" : "Sounds Muted"}
        </button>
      </div>

      {/* Real-time Status Alert / Toast message */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 bg-emerald-600 text-slate-950 rounded-2xl text-[11px] font-black tracking-wide flex items-center gap-2.5 shadow-md shadow-emerald-600/10"
          >
            <span>✨</span>
            <p className="text-white flex-1">{successMsg}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Countdown Box */}
      <div className="p-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 rounded-3xl border border-slate-800 text-white shadow-md shadow-slate-950/10 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </span>
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">
              Active Hydration & Diet Clock
            </span>
            <p className="text-xs font-bold text-slate-100 mt-0.5">
              {getNextReminderString()}
            </p>
          </div>
        </div>
        <div className="px-3.5 py-1.5 bg-emerald-500 text-slate-950 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0 self-end md:self-auto">
          <span>⏰</span> Live Tracking Active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Interactive Timeline Scheduling Dashboard (Span 7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm tracking-tight">
                  Daily Reminder Timeline
                </h3>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                  Your structured meal and hydration intervals. Tap the play button to test the alert instantly!
                </p>
              </div>
              <span className="text-[10px] bg-slate-100 font-black text-slate-600 px-2.5 py-0.5 rounded-full">
                {reminders.length} scheduled
              </span>
            </div>

            <div className="space-y-3">
              {reminders.length === 0 ? (
                <div className="p-10 text-center border-2 border-dashed border-slate-200 rounded-2xl">
                  <span className="text-3xl">📭</span>
                  <p className="text-xs text-slate-400 font-bold mt-2">No reminders scheduled.</p>
                  <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                    Use the custom schedule creator on the right to build hydration or diet alerts.
                  </p>
                </div>
              ) : (
                reminders.map((reminder) => {
                  const C = COLORS[reminder.type] || COLORS.water;
                  const IconComponent = ICONS[reminder.type] || Droplet;
                  return (
                    <div 
                      key={reminder.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                        reminder.active 
                          ? "bg-white border-slate-200/80 shadow-xs" 
                          : "bg-slate-50/50 border-slate-100 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Status Icon */}
                        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                          reminder.active ? `${C.bg} ${C.text} ${C.border}` : "bg-slate-200 border-slate-200 text-slate-400"
                        }`}>
                          <IconComponent className="w-4.5 h-4.5" />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="block text-xs font-black text-slate-800 truncate leading-none">
                              {reminder.label}
                            </span>
                            <span className="text-[9px] bg-slate-100 text-slate-500 font-extrabold px-1.5 py-0.5 rounded-md leading-none">
                              {reminder.type}
                            </span>
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 mt-1 leading-none">
                            <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                            {formatTime12h(reminder.time)}
                          </span>
                        </div>
                      </div>

                      {/* Right Hand Action Controls */}
                      <div className="flex items-center gap-2 shrink-0">
                        {/* Simulation / Test Trigger Button */}
                        {reminder.active && (
                          <button
                            type="button"
                            onClick={() => onSimulateTrigger(reminder)}
                            title="Simulate / Test Trigger"
                            className="p-1.5 bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-slate-500 hover:text-emerald-700 rounded-lg transition-all cursor-pointer flex items-center justify-center"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </button>
                        )}

                        {/* Active/Inactive Bell Toggle */}
                        <button
                          type="button"
                          onClick={() => handleToggleReminder(reminder.id)}
                          className={`p-1.5 border rounded-lg transition-all cursor-pointer ${
                            reminder.active 
                              ? "bg-slate-900 border-slate-900 text-white" 
                              : "bg-slate-100 border-slate-200 text-slate-400 hover:text-slate-700"
                          }`}
                          title={reminder.active ? "Mute Reminder" : "Enable Reminder"}
                        >
                          {reminder.active ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleDeleteReminder(reminder.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-lg transition-all cursor-pointer"
                          title="Delete Reminder"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Informational Tips Box */}
          <div className="bg-sky-50/50 border border-sky-100 p-4 rounded-3xl space-y-2">
            <div className="flex gap-2.5 items-start">
              <span className="text-sky-600 font-extrabold text-base mt-0.5">ℹ️</span>
              <div>
                <span className="block text-xs font-black text-sky-800 uppercase tracking-wide">
                  Importance of Scheduled Nutrition
                </span>
                <p className="text-[11px] text-slate-600 leading-relaxed font-semibold mt-0.5">
                  Consistent biological intervals optimize metabolic activity. Spacing out water intake maintains cell hydration levels, while eating fruits, snacks, and lightweight proteins on time avoids drastic sugar drops and controls portion cravings!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Custom Reminder Creator (Span 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                <Plus className="w-4.5 h-4.5 text-emerald-500" />
                Schedule New Reminder
              </h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                Set a daily alarm for a specific hydration check or meal pattern.
              </p>
            </div>

            <form onSubmit={handleCreateReminder} className="space-y-4">
              {/* Type Category Selector */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">
                  Reminder Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { val: "water", label: "💧 Water" },
                    { val: "food", label: "🥗 Food Time" },
                    { val: "snacks", label: "🍿 Snacks" },
                    { val: "fruits", label: "🍎 Fruits" },
                    { val: "dinner", label: "🍲 Dinner" }
                  ].map((cat) => (
                    <button
                      key={cat.val}
                      type="button"
                      onClick={() => setNewType(cat.val as any)}
                      className={`py-2 text-[11px] font-black rounded-xl border transition-all cursor-pointer ${
                        newType === cat.val
                          ? "bg-emerald-500 text-slate-950 border-emerald-500 shadow-xs"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                  Custom Label
                </label>
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder={`e.g. Morning 300ml, Pre-Lunch Snack`}
                  maxLength={30}
                  className="w-full text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Time Selector */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                  Alert Time (24-Hour Format)
                </label>
                <input
                  type="time"
                  required
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full text-xs font-black text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Preset Quick Buttons to pre-populate custom times */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">
                  Standard Hour Presets
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "08:00 AM", val: "08:00" },
                    { label: "11:00 AM", val: "11:00" },
                    { label: "01:30 PM", val: "13:30" },
                    { label: "04:30 PM", val: "16:30" },
                    { label: "07:30 PM", val: "19:30" }
                  ].map((p) => (
                    <button
                      key={p.val}
                      type="button"
                      onClick={() => setNewTime(p.val)}
                      className={`px-2.5 py-1 text-[9px] font-bold border rounded-lg transition-all cursor-pointer ${
                        newTime === p.val
                          ? "bg-slate-900 border-slate-900 text-white"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Trigger */}
              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 uppercase tracking-wider cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Alert Alarm
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
