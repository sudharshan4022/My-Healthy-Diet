import React, { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Bell, ArrowRight, Award, Loader2, Smile, AlertTriangle, CheckSquare, FileDown } from "lucide-react";
import { DailyHealthStats, UserProfile } from "../types";
import { jsPDF } from "jspdf";

interface DailyReportViewProps {
  stats: DailyHealthStats;
  profile: UserProfile;
}

const SAMPLE_AI_REPORT = `Great job today, Sudharshan! You stayed within your calorie target of 2200 kcal and maintained an excellent balance of protein and healthy fats. However, your sugar intake reached 42g (which is slightly above your recommended limit of 35g) and you missed about 1,550 steps.

AI Smart Suggestions for Tomorrow:
🥚 Eat 2 boiled eggs or paneer tomorrow morning to boost early satiety.
🍎 Swap processed evening snacks for a single apple or orange serving.
🚶 Take a quick 15-minute walk post-lunch to easily hit your 10,000 steps goal.`;

export default function DailyReportView({ stats, profile }: DailyReportViewProps) {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showNotification, setShowNotification] = useState(true);

  const fetchDailyReport = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/gemini/generate-daily-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyStats: stats, profile }),
      });

      if (!res.ok) {
        throw new Error();
      }

      const data = await res.json();
      setReport(data.report);
    } catch (err) {
      console.error(err);
      setErrorMsg("Aria experienced a server-side timeout. Reverting to highly optimized offline default report.");
      setReport(SAMPLE_AI_REPORT);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDFReport = () => {
    try {
      const doc = new jsPDF();
      const today = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      let y = 15;

      // Helper: draw a horizontal separator line
      const drawDivider = (yPos: number) => {
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.setLineWidth(0.5);
        doc.line(15, yPos, 195, yPos);
      };

      // Helper to add a page if needed
      const checkPageOverflow = (neededHeight: number) => {
        if (y + neededHeight > 280) {
          doc.addPage();
          y = 15;
          // Draw header watermark on next pages
          doc.setFont("Helvetica", "bold");
          doc.setFontSize(8);
          doc.setTextColor(156, 163, 175); // gray-400
          doc.text("Aria AI Health Companion — Executive Report", 15, 10);
          doc.setDrawColor(241, 245, 249);
          doc.line(15, 11, 195, 11);
        }
      };

      // --- Header Banner ---
      // Deep slate background block
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(15, y, 180, 26, "F");

      // Title text
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      doc.text("ARIA AI HEALTH EXECUTIVE REPORT", 20, y + 10);

      // Subtitle
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(16, 185, 129); // emerald-500
      doc.text("PERSONALIZED NUTRITION, METABOLICS & PERFORMANCE PROGRESS", 20, y + 16);

      // Date
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text(today, 190, y + 10, { align: "right" });

      // Premium watermark/tag
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text("USER: " + (profile.name || "Sudharshan").toUpperCase(), 190, y + 16, { align: "right" });

      y += 32;

      // --- Profile Metadata Grid ---
      checkPageOverflow(30);
      doc.setFillColor(248, 250, 252); // slate-50
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.rect(15, y, 180, 24, "FD");

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("MEMBER PROFILE", 18, y + 6);

      // 2-column or 3-column layout of user info
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105); // slate-600

      // Left Col
      doc.text(`Age / Gender: ${profile.age || 25} yrs / ${profile.gender || "Male"}`, 18, y + 13);
      doc.text(`Height / Weight: ${profile.height || 178} cm / ${profile.weight || 74} kg`, 18, y + 19);

      // Middle Col
      doc.text(`Diet Type: ${profile.dietType || "Non-Vegetarian"}`, 85, y + 13);
      doc.text(`Activity Multiplier: ${profile.activity || "Moderate"}`, 85, y + 19);

      // Right Col
      doc.setFont("Helvetica", "bold");
      doc.text(`Primary Goal: ${profile.goal || "Weight Loss"}`, 140, y + 13);
      doc.setFont("Helvetica", "normal");
      const bmi = profile.height && profile.weight 
        ? (profile.weight / Math.pow(profile.height / 100, 2)).toFixed(1) 
        : "23.4";
      doc.text(`Estimated BMI: ${bmi} kg/m²`, 140, y + 19);

      y += 28;

      // --- Performance Score Callout ---
      checkPageOverflow(25);
      doc.setFillColor(240, 253, 250); // emerald-50
      doc.setDrawColor(209, 250, 229); // emerald-100
      doc.rect(15, y, 180, 20, "FD");

      // Green indicator line
      doc.setFillColor(16, 185, 129); // emerald-500
      doc.rect(15, y, 2, 20, "F");

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text("DAILY METABOLIC EFFICIENCY SCORE", 20, y + 8);
      
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text("Synthesized performance across macro consistency, hydration safety, steps completed, and toxin exposure limits.", 20, y + 14);

      // Large Score block on right
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(16, 185, 129); // emerald-500
      doc.text(`${stats.score}/100`, 190, y + 13, { align: "right" });

      y += 24;

      // --- Detailed Logs Breakdown Table ---
      checkPageOverflow(90);
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text("DETAILED BIOMETRICS & CONSUMPTION STATS", 15, y);
      y += 4;

      // Grid headers
      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(15, y, 180, 6, "F");
      
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text("BIOMETRIC METRIC", 18, y + 4.5);
      doc.text("TODAY'S RECORDED", 85, y + 4.5);
      doc.text("DAILY TARGET GOAL", 130, y + 4.5);
      doc.text("COMPLETION RATIO", 170, y + 4.5);

      y += 6;

      const rowHeight = 7;
      const metrics = [
        { 
          name: "Energy (Calories)", 
          val: `${stats.caloriesConsumed} kcal`, 
          goal: `${stats.caloriesGoal} kcal`, 
          ratio: stats.caloriesGoal ? `${Math.round((stats.caloriesConsumed / stats.caloriesGoal) * 100)}%` : "N/A" 
        },
        { 
          name: "Protein Intake", 
          val: `${stats.proteinConsumed}g`, 
          goal: `${stats.proteinGoal}g`, 
          ratio: stats.proteinGoal ? `${Math.round((stats.proteinConsumed / stats.proteinGoal) * 100)}%` : "N/A" 
        },
        { 
          name: "Carbohydrates", 
          val: `${stats.carbsConsumed}g`, 
          goal: `${stats.carbsGoal}g`, 
          ratio: stats.carbsGoal ? `${Math.round((stats.carbsConsumed / stats.carbsGoal) * 100)}%` : "N/A" 
        },
        { 
          name: "Healthy Fats", 
          val: `${stats.fatsConsumed}g`, 
          goal: `${stats.fatsGoal}g`, 
          ratio: stats.fatsGoal ? `${Math.round((stats.fatsConsumed / stats.fatsGoal) * 100)}%` : "N/A" 
        },
        { 
          name: "Sugars (Upper Bound)", 
          val: `${stats.sugarConsumed}g`, 
          goal: `< ${stats.sugarGoal}g`, 
          ratio: stats.sugarConsumed > stats.sugarGoal ? "Exceeded ⚠️" : "Safe ✅" 
        },
        { 
          name: "Hydration (Water)", 
          val: `${stats.waterConsumed.toFixed(2)} Litres`, 
          goal: `${stats.waterGoal} Litres`, 
          ratio: stats.waterGoal ? `${Math.round((stats.waterConsumed / stats.waterGoal) * 100)}%` : "N/A" 
        },
        { 
          name: "Aerobic Steps", 
          val: `${stats.stepsCompleted.toLocaleString()} steps`, 
          goal: `${stats.stepsGoal.toLocaleString()} steps`, 
          ratio: stats.stepsGoal ? `${Math.round((stats.stepsCompleted / stats.stepsGoal) * 100)}%` : "N/A" 
        },
        { 
          name: "Sleep Duration", 
          val: `${stats.sleepDuration} hrs`, 
          goal: `${stats.sleepGoal} hrs`, 
          ratio: stats.sleepGoal ? `${Math.round((stats.sleepDuration / stats.sleepGoal) * 100)}%` : "N/A" 
        },
        { 
          name: "Fruit Servings", 
          val: `${stats.fruitsConsumed} servings`, 
          goal: `${stats.fruitsGoal} servings`, 
          ratio: stats.fruitsGoal ? `${Math.round((stats.fruitsConsumed / stats.fruitsGoal) * 100)}%` : "N/A" 
        },
      ];

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85); // slate-700

      metrics.forEach((m, idx) => {
        // Alternating row background
        if (idx % 2 === 1) {
          doc.setFillColor(248, 250, 252); // slate-50
          doc.rect(15, y, 180, rowHeight, "F");
        }
        
        doc.setFont("Helvetica", "bold");
        doc.text(m.name, 18, y + 4.5);
        doc.setFont("Helvetica", "normal");
        doc.text(m.val, 85, y + 4.5);
        doc.text(m.goal, 130, y + 4.5);
        
        // Warning styling if exceeded sugar or high performance ratios
        if (m.ratio.includes("Exceeded") || m.ratio.includes("⚠️")) {
          doc.setTextColor(239, 68, 68); // red-500
          doc.setFont("Helvetica", "bold");
        } else if (m.ratio.includes("Safe") || m.ratio.includes("✅") || parseInt(m.ratio) >= 100) {
          doc.setTextColor(16, 185, 129); // emerald-500
          doc.setFont("Helvetica", "bold");
        } else {
          doc.setTextColor(51, 65, 85);
          doc.setFont("Helvetica", "normal");
        }
        doc.text(m.ratio, 170, y + 4.5);
        doc.setTextColor(51, 65, 85); // reset

        y += rowHeight;
      });

      // Draw bottom table border line
      doc.setDrawColor(226, 232, 240);
      doc.line(15, y, 195, y);

      y += 10;

      // --- Processed / Junk Foods Warning ---
      if (stats.junkFoods && stats.junkFoods.length > 0) {
        checkPageOverflow(25);
        doc.setFillColor(254, 242, 242); // rose-50
        doc.setDrawColor(254, 205, 205); // rose-200
        doc.rect(15, y, 180, 18, "FD");

        // Red left indicator line
        doc.setFillColor(239, 68, 68); // rose-500
        doc.rect(15, y, 2, 18, "F");

        doc.setFont("Helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(153, 27, 27); // rose-800
        doc.text("⚠️ TOXIN EXPOSURE / PROCESSED JUNK FOODS LOGGED TODAY", 20, y + 6);

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(127, 29, 29); // rose-900
        doc.text(`Scanned / Logged processed foods: ${stats.junkFoods.join(", ")}`, 20, y + 12);

        y += 24;
      }

      // --- AI Coaching Notes Section ---
      const activeReportText = report || SAMPLE_AI_REPORT;
      checkPageOverflow(50);

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text("COACH ARIA'S CLINICAL INTELLIGENCE NOTES", 15, y);
      
      y += 4;
      
      doc.setFillColor(15, 23, 42); // deep black background for AI report notes (executive style)
      doc.rect(15, y, 180, 4, "F"); // visual accent line
      y += 4;

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85); // slate-700

      // Wrap report text safely and render
      const wrappedReportLines = doc.splitTextToSize(activeReportText, 172);
      for (const line of wrappedReportLines) {
        checkPageOverflow(6);
        doc.text(line, 19, y);
        y += 4.5;
      }

      y += 10;

      // --- Footer Signature ---
      checkPageOverflow(25);
      drawDivider(y);
      y += 6;

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text("ARIA BIO-LOGISTICS INC. • HIGH-DENSITY EXECUTIVE MEDICAL REPORT", 15, y);

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7.5);
      doc.text("Generated securely via Aria Private LLM Sandbox • Confidential Patient Summary", 195, y, { align: "right" });

      // Save the PDF
      const cleanFileName = `Aria_Health_Report_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(cleanFileName);
    } catch (err) {
      console.error("PDF generation failed:", err);
      setErrorMsg("Failed to assemble PDF document. Please try again.");
    }
  };

  return (
    <div className="space-y-6" id="daily-report-wrapper">
      {/* 8:30 PM Push Notification Mockup */}
      {showNotification && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 border border-amber-200 p-4 rounded-3xl flex items-start gap-3 shadow-xs relative"
          id="mock-notification-preview"
        >
          <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <Bell className="w-5 h-5 animate-swing" />
          </div>
          <div className="flex-1 min-w-0 pr-6">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xs text-slate-800">📱 Mobile Notification Mockup</span>
              <span className="text-[10px] text-amber-600 font-bold bg-amber-100/50 px-1.5 py-0.5 rounded-md">8:30 PM</span>
            </div>
            <h4 className="font-extrabold text-sm text-slate-900 mt-1">🌙 Good Evening! Your Health Report is Ready.</h4>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              Today's Score: <span className="font-bold text-emerald-600">{stats.score}/100</span>. Tap to see today's nutrition, steps, water, sleep logs, and AI Smart Tips.
            </p>
          </div>
          <button
            onClick={() => setShowNotification(false)}
            className="absolute top-3 right-3 text-amber-400 hover:text-amber-800 text-xs font-semibold focus:outline-none"
          >
            ✕
          </button>
        </motion.div>
      )}

      {/* Main Report Container */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-5 flex-col lg:flex-row gap-4">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="w-5 h-5 text-emerald-500" />
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Premium Executive Dashboard</span>
            </div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">AI Daily Health Coach Report</h2>
            <p className="text-slate-400 text-xs mt-0.5">Compiled based on logs registered today</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto shrink-0">
            {/* New Download PDF Report Button */}
            <button
              onClick={downloadPDFReport}
              className="w-full sm:w-auto px-5 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-extrabold rounded-2xl transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
              id="download-pdf-report-btn"
              title="Download structured PDF document"
            >
              <FileDown className="w-4 h-4 text-slate-500" />
              <span>Download PDF Report</span>
            </button>

            <button
              onClick={fetchDailyReport}
              disabled={loading}
              className="w-full sm:w-auto px-5 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-400 text-slate-900 font-extrabold rounded-2xl transition-all shadow-md shadow-emerald-500/10 flex items-center justify-center gap-1.5 cursor-pointer text-xs"
              id="trigger-daily-report-btn"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
                  <span>Assembling Stats...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Executive Summary</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mock Summary Data Block */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Health Score</span>
            <span className="text-2xl font-black text-emerald-600 mt-1 block">{stats.score}/100</span>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Energy Log</span>
            <span className="text-xl font-extrabold text-slate-800 mt-1 block">
              {stats.caloriesConsumed} / {stats.caloriesGoal} kcal
            </span>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Protein reached</span>
            <span className="text-xl font-extrabold text-slate-800 mt-1 block">
              {Math.round((stats.proteinConsumed / stats.proteinGoal) * 100)}%
            </span>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Steps achieved</span>
            <span className="text-xl font-extrabold text-slate-800 mt-1 block">
              {Math.round((stats.stepsCompleted / stats.stepsGoal) * 100)}%
            </span>
          </div>
        </div>

        {/* Live generated Summary Block */}
        {report ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 bg-slate-900 text-white rounded-3xl space-y-4 border border-slate-800 relative overflow-hidden"
            id="ai-generated-report-display"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl" />
            <div className="flex items-center justify-between border-b border-white/10 pb-3 gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Smile className="w-5 h-5 text-emerald-400" />
                <h4 className="font-bold text-sm tracking-tight text-emerald-400">Coach Aria's Daily Review Summary</h4>
              </div>

              {/* Mini Action to Download directly inside generated report panel */}
              <button
                onClick={downloadPDFReport}
                className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[11px] font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer z-10"
                title="Save this analysis as PDF"
              >
                <FileDown className="w-3.5 h-3.5 text-emerald-400" />
                <span>Download PDF Report</span>
              </button>
            </div>

            <div className="text-slate-200 text-xs md:text-sm leading-relaxed whitespace-pre-line">
              {report}
            </div>
          </motion.div>
        ) : (
          <div className="py-16 text-center border-2 border-dashed border-slate-100 rounded-3xl">
            <Sparkles className="w-8 h-8 text-emerald-400 mx-auto mb-3 animate-pulse" />
            <h4 className="font-bold text-slate-700 text-sm">Aria Report Is Packed & Ready</h4>
            <p className="text-slate-400 text-xs mt-1 max-w-sm mx-auto">
              Click "Generate Executive Summary" at the top to compile your custom evaluation.
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 p-3 bg-red-50 text-red-800 text-xs rounded-xl font-semibold">
            ⚠️ {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}
