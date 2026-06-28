import React, { useState } from "react";
import { motion } from "motion/react";
import { UserProfile } from "../types";
import { User, Target, Compass, Sparkles, Flame, Calendar, ArrowRight } from "lucide-react";

interface ProfileSetupProps {
  initialProfile: UserProfile;
  onSave: (profile: UserProfile) => void;
}

export default function ProfileSetup({ initialProfile, onSave }: ProfileSetupProps) {
  const [profile, setProfile] = useState<UserProfile>(initialProfile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(profile);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-xl mx-auto bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-100/50"
      id="profile-setup-container"
    >
      <div className="text-center mb-8">
        <div className="inline-flex p-3 bg-emerald-50 rounded-2xl text-emerald-600 mb-3">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Set Your Wellness Blueprint</h2>
        <p className="text-slate-500 mt-1 text-sm">
          Aria, your AI Health Coach, needs this data to personalize your daily targets and scores.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              required
              placeholder="e.g. Sudharshan"
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              id="profile-name-input"
            />
          </div>
        </div>

        {/* Age & Gender Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Age (Years)
            </label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="number"
                min="5"
                max="120"
                required
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm"
                value={profile.age || ""}
                onChange={(e) => setProfile({ ...profile, age: Number(e.target.value) })}
                id="profile-age-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Gender
            </label>
            <select
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm"
              value={profile.gender}
              onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
              id="profile-gender-select"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-Binary">Non-Binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>

        {/* Height & Weight Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Height (cm)
            </label>
            <input
              type="number"
              min="100"
              max="250"
              required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm"
              value={profile.height || ""}
              onChange={(e) => setProfile({ ...profile, height: Number(e.target.value) })}
              id="profile-height-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Weight (kg)
            </label>
            <input
              type="number"
              min="30"
              max="300"
              required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm"
              value={profile.weight || ""}
              onChange={(e) => setProfile({ ...profile, weight: Number(e.target.value) })}
              id="profile-weight-input"
            />
          </div>
        </div>

        {/* Goal */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
            Your Health Goal
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: "Weight Loss", label: "Weight Loss", desc: "Burn fat & tone" },
              { id: "Maintain Weight", label: "Maintain Weight", desc: "Balance energy" },
              { id: "Muscle Gain", label: "Muscle Gain", desc: "Increase lean mass" },
              { id: "Improve Fitness", label: "Improve Fitness", desc: "Boost stamina" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setProfile({ ...profile, goal: opt.id as any })}
                className={`p-3.5 rounded-2xl border text-left transition-all relative ${
                  profile.goal === opt.id
                    ? "border-emerald-500 bg-emerald-50/50 text-emerald-800 ring-2 ring-emerald-500/10"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
                id={`goal-btn-${opt.id.replace(/\s+/g, "-").toLowerCase()}`}
              >
                <div className="font-semibold text-xs md:text-sm">{opt.label}</div>
                <div className="text-[10px] md:text-xs text-slate-400 mt-0.5">{opt.desc}</div>
                {profile.goal === opt.id && (
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Diet Type */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
            Diet Style
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: "Vegetarian", label: "Vegetarian", emoji: "🥦" },
              { id: "Non-Vegetarian", label: "Non-Veg", emoji: "🍗" },
              { id: "Vegan", label: "Vegan", emoji: "🌱" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setProfile({ ...profile, dietType: opt.id as any })}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  profile.dietType === opt.id
                    ? "border-emerald-500 bg-emerald-50/50 text-emerald-800 ring-2 ring-emerald-500/10"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
                id={`diet-btn-${opt.id.toLowerCase()}`}
              >
                <span className="text-xl block mb-1">{opt.emoji}</span>
                <span className="font-semibold text-xs">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Activity Level */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
            Physical Activity Level
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: "Sedentary", label: "Light", desc: "Desk job" },
              { id: "Moderate", label: "Active", desc: "Exercise 3-5x/wk" },
              { id: "Very Active", label: "Heavy", desc: "Daily intense gym" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setProfile({ ...profile, activity: opt.id as any })}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  profile.activity === opt.id
                    ? "border-emerald-500 bg-emerald-50/50 text-emerald-800 ring-2 ring-emerald-500/10"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
                id={`activity-btn-${opt.id.replace(/\s+/g, "-").toLowerCase()}`}
              >
                <span className="font-semibold text-xs block">{opt.label}</span>
                <span className="text-[10px] text-slate-400 mt-0.5 block">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all shadow-md shadow-emerald-600/10 hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer mt-8"
          id="profile-submit-btn"
        >
          <span>Calculate My targets & Start Coach Aria</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </motion.div>
  );
}
