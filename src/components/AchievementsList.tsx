import React from "react";
import { motion } from "motion/react";
import { Award, CheckCircle2, ShieldAlert, Zap, Droplet, Star } from "lucide-react";
import { Achievement, DailyHealthStats } from "../types";

interface AchievementsListProps {
  stats: DailyHealthStats;
}

export default function AchievementsList({ stats }: AchievementsListProps) {
  // Dynamically calculate which achievements are unlocked based on the current live state
  const achievementsList: Achievement[] = [
    {
      id: "water_streak",
      title: "7-Day Hydration Streak",
      description: "Reach your 3L water goal consecutively",
      iconName: "Droplet",
      unlocked: stats.waterConsumed >= stats.waterGoal,
      progress: Math.round((stats.waterConsumed / stats.waterGoal) * 100),
    },
    {
      id: "steps_10k",
      title: "10K Steps Champion",
      description: "Hit the gold standard of 10,000 walking steps",
      iconName: "Zap",
      unlocked: stats.stepsCompleted >= stats.stepsGoal,
      progress: Math.round((stats.stepsCompleted / stats.stepsGoal) * 100),
    },
    {
      id: "clean_breakfast",
      title: "Healthy Breakfast",
      description: "Consume a calorie-balanced morning breakfast",
      iconName: "Award",
      unlocked: stats.caloriesConsumed > 100 && stats.caloriesConsumed < 2300,
      progress: stats.caloriesConsumed > 100 ? 100 : 0,
    },
    {
      id: "protein_hero",
      title: "Protein Champion",
      description: "Eat over 100g or reach your protein goal",
      iconName: "Star",
      unlocked: stats.proteinConsumed >= stats.proteinGoal,
      progress: Math.round((stats.proteinConsumed / stats.proteinGoal) * 100),
    },
    {
      id: "no_soda",
      title: "Zero Soft Drinks",
      description: "Avoid toxic artificial sweeteners and sodas",
      iconName: "CheckCircle2",
      unlocked: !stats.junkFoods.some((j) => /soda|cola|sprite|pepsi/i.test(j)),
      progress: stats.junkFoods.some((j) => /soda|cola|sprite|pepsi/i.test(j)) ? 0 : 100,
    },
    {
      id: "sugar_control",
      title: "Sugar Under Lock",
      description: "Keep your total sugar levels below the recommended 35g",
      iconName: "CheckCircle2",
      unlocked: stats.sugarConsumed <= stats.sugarGoal,
      progress: stats.sugarConsumed <= stats.sugarGoal ? 100 : Math.round((stats.sugarGoal / stats.sugarConsumed) * 100),
    },
  ];

  const unlockedCount = achievementsList.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6" id="achievements-wrapper">
      {/* Overview Block */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 relative overflow-hidden" id="achievements-overview-hero">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl" />
        <div className="flex items-center gap-2 mb-2">
          <Award className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl font-bold tracking-tight">Achievements & Milestones</h2>
        </div>
        <p className="text-slate-300 text-xs">
          Unlock badges as you input and optimize your daily parameters. Track consistency.
        </p>

        <div className="flex gap-4 mt-6 items-center">
          <div className="p-3 bg-white/10 rounded-2xl text-center shrink-0 min-w-24">
            <div className="text-2xl font-black text-emerald-400">{unlockedCount} / {achievementsList.length}</div>
            <div className="text-[10px] text-slate-300 font-semibold uppercase mt-0.5">Unlocked</div>
          </div>

          <div className="flex-1">
            <div className="text-xs font-semibold flex justify-between mb-1.5">
              <span>Overall Milestone Progress</span>
              <span>{Math.round((unlockedCount / achievementsList.length) * 100)}%</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2.5">
              <div
                className="bg-emerald-400 h-2.5 rounded-full transition-all duration-700"
                style={{ width: `${(unlockedCount / achievementsList.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="achievements-grid-container">
        {achievementsList.map((badge) => (
          <div
            key={badge.id}
            className={`bg-white border rounded-3xl p-5 shadow-xs flex flex-col justify-between transition-all relative overflow-hidden ${
              badge.unlocked ? "border-emerald-100" : "border-slate-100 opacity-75"
            }`}
          >
            {badge.unlocked && (
              <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-500/5 rounded-bl-3xl flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              </div>
            )}

            <div>
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-3 ${
                badge.unlocked ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
              }`}>
                {badge.iconName === "Droplet" && <Droplet className="w-5 h-5 fill-current" />}
                {badge.iconName === "Zap" && <Zap className="w-5 h-5 fill-current" />}
                {badge.iconName === "Award" && <Award className="w-5 h-5" />}
                {badge.iconName === "Star" && <Star className="w-5 h-5 fill-current" />}
                {badge.iconName === "CheckCircle2" && <CheckCircle2 className="w-5 h-5" />}
              </div>

              <h4 className="font-extrabold text-slate-800 text-sm md:text-base leading-snug">{badge.title}</h4>
              <p className="text-slate-400 text-xs mt-1 leading-snug">{badge.description}</p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-50 space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold text-slate-400">
                <span>PROGRESS</span>
                <span className={badge.unlocked ? "text-emerald-600" : "text-slate-600"}>
                  {badge.progress}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full ${badge.unlocked ? "bg-emerald-500" : "bg-slate-400"}`}
                  style={{ width: `${Math.min(100, badge.progress)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
