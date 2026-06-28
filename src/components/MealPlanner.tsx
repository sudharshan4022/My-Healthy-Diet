import React, { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Calendar, UtensilsCrossed, Apple, Loader2, ArrowRight } from "lucide-react";
import { UserProfile, MealPlanDay } from "../types";

interface MealPlannerProps {
  profile: UserProfile;
}

const DEFAULT_PLAN: MealPlanDay = {
  breakfast: {
    name: "Oatmeal with Almonds & Banana",
    calories: 380,
    protein: "14g",
    description: "Rolled oats boiled in skimmed milk, topped with 10 crushed almonds and half a sliced banana."
  },
  lunch: {
    name: "Brown Rice with Dal & Mixed Sabzi",
    calories: 520,
    protein: "18g",
    description: "1 cup brown rice served with thick yellow lentil soup (dal) and a side of steamed spinach and cauliflower."
  },
  dinner: {
    name: "Grilled Paneer/Tofu Salad",
    calories: 410,
    protein: "22g",
    description: "150g spiced grilled paneer or tofu tossed with cucumbers, cherry tomatoes, olives, and lemon vinaigrette dressing."
  },
  snacks: {
    name: "Greek Yogurt with Chia Seeds",
    calories: 180,
    protein: "15g",
    description: "Low fat Greek yogurt mixed with a teaspoon of organic honey and hydrated chia seeds."
  },
  coachAdvice: "This meal blueprint is dense in plant-based protein and rich dietary fiber to keep your glycemic spikes exceptionally flat today. Walk for 15 minutes post-lunch to maximize digestion."
};

export default function MealPlanner({ profile }: MealPlannerProps) {
  const [preferences, setPreferences] = useState({
    focus: "High Protein & Fiber",
    exclude: "No soy products",
  });
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<MealPlanDay>(DEFAULT_PLAN);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchAIMealPlan = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/gemini/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, preferences }),
      });

      if (!res.ok) {
        throw new Error("Failed to compile AI meal plan. Reverting to smart default.");
      }

      const data = await res.json();
      setPlan(data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Aria encountered a backend signal error. Displaying highly optimized local plan instead.");
      setPlan(DEFAULT_PLAN);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="meal-planner-wrapper">
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-1.5 mb-2">
          <Sparkles className="w-5 h-5 text-emerald-500" />
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Aria AI Meal Architect</span>
        </div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Create Your Daily Culinary Blueprint</h2>
        <p className="text-slate-400 text-xs mt-0.5">
          Based on your <span className="font-semibold text-emerald-600">{profile.dietType}</span> diet and <span className="font-semibold text-indigo-600">{profile.goal}</span> goal.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Macro & Culinary Focus</label>
            <input
              type="text"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              value={preferences.focus}
              onChange={(e) => setPreferences({ ...preferences, focus: e.target.value })}
              id="meal-focus-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Ingredients to Exclude / Allergens</label>
            <input
              type="text"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              value={preferences.exclude}
              onChange={(e) => setPreferences({ ...preferences, exclude: e.target.value })}
              id="meal-exclude-input"
            />
          </div>
        </div>

        <button
          onClick={fetchAIMealPlan}
          disabled={loading}
          className="w-full mt-6 py-3.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-slate-900/10"
          id="generate-meal-plan-btn"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              <span>Architecting Culinary Plan...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Generate AI Meal Plan</span>
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200 rounded-2xl">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Meal Plan Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="meal-plan-cards-container">
        
        {/* Breakfast */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full blur-xl" />
          <div className="flex justify-between items-start">
            <span className="px-2.5 py-1 text-[10px] font-bold bg-orange-50 text-orange-600 border border-orange-100 rounded-full uppercase">
              🌅 Breakfast
            </span>
            <span className="text-xs font-bold text-slate-500">{plan.breakfast.calories} kcal • {plan.breakfast.protein} Protein</span>
          </div>
          <h4 className="font-extrabold text-slate-800 text-base">{plan.breakfast.name}</h4>
          <p className="text-slate-500 text-xs leading-relaxed">{plan.breakfast.description}</p>
        </div>

        {/* Lunch */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl" />
          <div className="flex justify-between items-start">
            <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full uppercase">
              🍱 Lunch
            </span>
            <span className="text-xs font-bold text-slate-500">{plan.lunch.calories} kcal • {plan.lunch.protein} Protein</span>
          </div>
          <h4 className="font-extrabold text-slate-800 text-base">{plan.lunch.name}</h4>
          <p className="text-slate-500 text-xs leading-relaxed">{plan.lunch.description}</p>
        </div>

        {/* Dinner */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl" />
          <div className="flex justify-between items-start">
            <span className="px-2.5 py-1 text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full uppercase">
              🌙 Dinner
            </span>
            <span className="text-xs font-bold text-slate-500">{plan.dinner.calories} kcal • {plan.dinner.protein} Protein</span>
          </div>
          <h4 className="font-extrabold text-slate-800 text-base">{plan.dinner.name}</h4>
          <p className="text-slate-500 text-xs leading-relaxed">{plan.dinner.description}</p>
        </div>

        {/* Snacks */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl" />
          <div className="flex justify-between items-start">
            <span className="px-2.5 py-1 text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100 rounded-full uppercase">
              🍎 Snack
            </span>
            <span className="text-xs font-bold text-slate-500">{plan.snacks.calories} kcal • {plan.snacks.protein} Protein</span>
          </div>
          <h4 className="font-extrabold text-slate-800 text-base">{plan.snacks.name}</h4>
          <p className="text-slate-500 text-xs leading-relaxed">{plan.snacks.description}</p>
        </div>
      </div>

      {/* AI Coach Summary text */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 relative overflow-hidden" id="meal-coach-summary-box">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl" />
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <h3 className="font-bold text-sm tracking-tight text-emerald-400">Coach Aria's Daily Dietary Advice</h3>
        </div>
        <p className="text-slate-200 text-xs leading-relaxed md:text-sm">
          "{plan.coachAdvice}"
        </p>
      </div>
    </div>
  );
}
