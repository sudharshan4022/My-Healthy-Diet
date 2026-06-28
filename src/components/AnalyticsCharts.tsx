import React, { useState } from "react";
import { motion } from "motion/react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell,
  PieChart,
  Pie
} from "recharts";
import { ChartDataPoint } from "../types";
import { TrendingUp, BarChart3, Activity, Heart, ShieldAlert, Award } from "lucide-react";

interface AnalyticsChartsProps {
  chartData: ChartDataPoint[];
}

export default function AnalyticsCharts({ chartData }: AnalyticsChartsProps) {
  const [activeChartTab, setActiveChartTab] = useState<"calories" | "weight" | "water" | "steps" | "sleep" | "macros">("calories");

  // Generate sum statistics for summaries
  const totalSteps = chartData.reduce((acc, d) => acc + d.steps, 0);
  const avgSleep = (chartData.reduce((acc, d) => acc + d.sleep, 0) / chartData.length).toFixed(1);
  const avgWater = (chartData.reduce((acc, d) => acc + d.water, 0) / chartData.length).toFixed(1);
  const avgWeight = (chartData.reduce((acc, d) => acc + d.weight, 0) / chartData.length).toFixed(1);

  // Macros Pie Data representation
  const avgMacros = {
    protein: Math.round(chartData.reduce((acc, d) => acc + d.protein, 0) / chartData.length),
    carbs: Math.round(chartData.reduce((acc, d) => acc + d.carbs, 0) / chartData.length),
    fat: Math.round(chartData.reduce((acc, d) => acc + d.fat, 0) / chartData.length),
  };

  const macroPieData = [
    { name: "Protein (g)", value: avgMacros.protein, color: "#10b981" },
    { name: "Carbohydrates (g)", value: avgMacros.carbs, color: "#3b82f6" },
    { name: "Fats (g)", value: avgMacros.fat, color: "#6366f1" },
  ];

  return (
    <div className="space-y-6" id="analytics-charts-wrapper">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-white border border-slate-100 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Power BI Health Analytics</h2>
          <p className="text-slate-400 text-xs mt-0.5">Interactive long-term metabolic charts & trends</p>
        </div>

        {/* Chart Selector Tabs */}
        <div className="flex flex-wrap gap-1 bg-slate-50 p-1 rounded-2xl">
          {[
            { id: "calories", label: "🔥 Calories" },
            { id: "weight", label: "⚖️ Weight" },
            { id: "water", label: "💧 Water" },
            { id: "steps", label: "🚶 Steps" },
            { id: "sleep", label: "😴 Sleep" },
            { id: "macros", label: "🥩 Macros" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveChartTab(tab.id as any)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeChartTab === tab.id
                  ? "bg-white text-slate-800 shadow-xs border border-slate-100"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              id={`chart-tab-${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Analytics Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="analytics-summary-bar">
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Average Weight</div>
          <div className="text-xl font-extrabold text-slate-800 mt-1">{avgWeight} kg</div>
          <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">↓ 1.2kg vs last month</div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Steps Walked</div>
          <div className="text-xl font-extrabold text-slate-800 mt-1">{totalSteps.toLocaleString()}</div>
          <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">🌟 84% goal consistency</div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Avg Sleep Duration</div>
          <div className="text-xl font-extrabold text-slate-800 mt-1">{avgSleep} Hours</div>
          <div className="text-[10px] text-indigo-600 font-semibold mt-0.5">🌙 Optimal REM cycle</div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Daily Hydration Avg</div>
          <div className="text-xl font-extrabold text-slate-800 mt-1">{avgWater} Litres</div>
          <div className="text-[10px] text-teal-600 font-semibold mt-0.5">💧 Reached 92% of target</div>
        </div>
      </div>

      {/* Interactive Chart Display Area */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
        <div className="h-96 w-full" id="active-rechart-canvas">
          {activeChartTab === "calories" && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} unit=" kcal" />
                <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #f1f5f9", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }} />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="calories" name="Consumed Calories" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCalories)" />
                <Line type="monotone" dataKey="caloriesTarget" name="Daily Calorie Budget" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="5 5" />
                <ReferenceLine y={2200} label={{ value: "Maintain Target", fill: "#f59e0b", fontSize: 10 }} stroke="#f59e0b" strokeDasharray="3 3" />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {activeChartTab === "weight" && (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" domain={[70, 90]} fontSize={11} unit=" kg" />
                <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #f1f5f9" }} />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="weight" name="Body Weight (kg)" stroke="#6366f1" strokeWidth={3} activeDot={{ r: 8 }} />
                <ReferenceLine y={78} label={{ value: "Weight Goal", fill: "#10b981", fontSize: 10 }} stroke="#10b981" strokeDasharray="3 3" />
              </LineChart>
            </ResponsiveContainer>
          )}

          {activeChartTab === "water" && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} unit=" L" />
                <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #f1f5f9" }} />
                <Legend iconType="circle" />
                <Bar dataKey="water" name="Water Intake" fill="#14b8a6" radius={[10, 10, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.water >= 3 ? "#0f766e" : "#14b8a6"} />
                  ))}
                </Bar>
                <ReferenceLine y={3} label={{ value: "3L Goal", fill: "#14b8a6", fontSize: 10 }} stroke="#14b8a6" strokeDasharray="3 3" />
              </BarChart>
            </ResponsiveContainer>
          )}

          {activeChartTab === "steps" && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #f1f5f9" }} />
                <Legend iconType="circle" />
                <Bar dataKey="steps" name="Steps Walked" fill="#3b82f6" radius={[10, 10, 0, 0]} />
                <ReferenceLine y={10000} label={{ value: "10K Steps Goal", fill: "#10b981", fontSize: 10 }} stroke="#10b981" strokeDasharray="3 3" />
              </BarChart>
            </ResponsiveContainer>
          )}

          {activeChartTab === "sleep" && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} unit=" hrs" />
                <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #f1f5f9" }} />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="sleep" name="Sleep Duration (hrs)" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSleep)" />
                <ReferenceLine y={8} label={{ value: "8 Hours Optimal", fill: "#8b5cf6", fontSize: 10 }} stroke="#8b5cf6" strokeDasharray="3 3" />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {activeChartTab === "macros" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {macroPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}g`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>

              <div className="space-y-4">
                <h4 className="font-bold text-slate-800 text-sm">Balanced Macro Distribution</h4>
                <p className="text-slate-500 text-xs">
                  Your average macro ratios represent a highly athletic, clean diet pattern recommended for {avgMacros.protein > 110 ? "lean muscle maintenance" : "gradual weight reduction"}.
                </p>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center p-2.5 bg-emerald-50 rounded-xl text-emerald-800">
                    <span className="font-semibold">🥩 Protein (Avg)</span>
                    <span className="font-extrabold">{avgMacros.protein}g</span>
                  </div>
                  <div className="flex justify-between items-center p-2.5 bg-blue-50 rounded-xl text-blue-800">
                    <span className="font-semibold">🍞 Carbohydrates (Avg)</span>
                    <span className="font-extrabold">{avgMacros.carbs}g</span>
                  </div>
                  <div className="flex justify-between items-center p-2.5 bg-indigo-50 rounded-xl text-indigo-800">
                    <span className="font-semibold">🥑 Fats (Avg)</span>
                    <span className="font-extrabold">{avgMacros.fat}g</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
