import React, { useState } from "react";
import { Search, Plus, Info, AlertTriangle, Sparkles, TrendingDown, RefreshCw, X, Check } from "lucide-react";
import { FoodItem, DailyHealthStats } from "../types";
import { motion, AnimatePresence } from "motion/react";

export interface ExtendedFoodItem extends FoodItem {
  isJunk?: boolean;
  warning?: string;
  alternative?: string;
  alternativeCalories?: number;
}

export const FOOD_DATABASE: ExtendedFoodItem[] = [
  // Indian Foods (Healthy)
  { id: "db_1", name: "Chicken Biryani", calories: 680, protein: 24, fat: 28, carbs: 65, sugar: 3, category: "Indian Food" },
  { id: "db_2", name: "Paneer Tikka (100g)", calories: 250, protein: 15, fat: 18, carbs: 8, sugar: 1, category: "Indian Food" },
  { id: "db_3", name: "Whole Wheat Roti (1)", calories: 85, protein: 3, fat: 1, carbs: 18, sugar: 0, category: "Indian Food" },
  { id: "db_4", name: "Dal Tadka (1 cup)", calories: 150, protein: 8, fat: 5, carbs: 20, sugar: 1, category: "Indian Food" },
  { id: "db_5", name: "Idli Sambar (2 idlis)", calories: 320, protein: 9, fat: 2, carbs: 60, sugar: 3, category: "Indian Food" },
  { id: "db_6", name: "Masala Dosa with Chutney", calories: 410, protein: 7, fat: 12, carbs: 68, sugar: 2, category: "Indian Food" },
  { id: "db_31", name: "Chana Masala (1 cup)", calories: 220, protein: 10, fat: 6, carbs: 32, sugar: 4, category: "Indian Food" },
  { id: "db_32", name: "Palak Paneer (1 cup)", calories: 290, protein: 14, fat: 21, carbs: 10, sugar: 2, category: "Indian Food" },

  // International Foods (Healthy)
  { id: "db_7", name: "Greek Salad with Feta", calories: 350, protein: 8, fat: 28, carbs: 12, sugar: 4, category: "International Food" },
  { id: "db_8", name: "Spaghetti Bolognese", calories: 590, protein: 22, fat: 16, carbs: 80, sugar: 6, category: "International Food" },
  { id: "db_9", name: "Sushi Platter (6 pieces)", calories: 280, protein: 12, fat: 3, carbs: 45, sugar: 5, category: "International Food" },
  { id: "db_10", name: "Grilled Salmon with Asparagus", calories: 380, protein: 34, fat: 22, carbs: 6, sugar: 0, category: "International Food" },
  { id: "db_33", name: "Avocado Toast (1 slice)", calories: 210, protein: 5, fat: 12, carbs: 22, sugar: 1, category: "International Food" },
  { id: "db_34", name: "Quinoa Salad Bowl", calories: 310, protein: 9, fat: 8, carbs: 48, sugar: 3, category: "International Food" },

  // Dry Fruits
  { id: "db_11", name: "Almonds (30g / ~23 nuts)", calories: 170, protein: 6, fat: 14, carbs: 6, sugar: 1, category: "Dry Fruits" },
  { id: "db_12", name: "Walnuts (30g)", calories: 185, protein: 4, fat: 18, carbs: 4, sugar: 0, category: "Dry Fruits" },
  { id: "db_13", name: "Chia Seeds (1 tbsp / 12g)", calories: 60, protein: 2, fat: 4, carbs: 5, sugar: 0, category: "Dry Fruits" },
  { id: "db_14", name: "Dates (2 pieces / 48g)", calories: 135, protein: 1, fat: 0, carbs: 36, sugar: 32, category: "Dry Fruits" },
  { id: "db_35", name: "Pistachios (30g shelled)", calories: 160, protein: 6, fat: 13, carbs: 8, sugar: 2, category: "Dry Fruits" },
  { id: "db_36", name: "Cashews (30g)", calories: 155, protein: 5, fat: 12, carbs: 9, sugar: 2, category: "Dry Fruits" },

  // Fast Foods & Sweets (JUNK FOODS with warnings & healthy alternatives)
  { 
    id: "db_15", 
    name: "Margarita Pizza (1 slice)", 
    calories: 275, protein: 11, fat: 9, carbs: 32, sugar: 3, 
    category: "Fast Food & Sweets",
    isJunk: true,
    warning: "Refined flour crust and saturated fats from processed cheese trigger high insulin spikes and gut inflammation.",
    alternative: "Whole Wheat Pita Paneer Pizza",
    alternativeCalories: 180
  },
  { 
    id: "db_16", 
    name: "Double Cheeseburger", 
    calories: 540, protein: 31, fat: 29, carbs: 38, sugar: 7, 
    category: "Fast Food & Sweets",
    isJunk: true,
    warning: "Deep-fried patty and industrial trans-fats increase LDL (bad) cholesterol and create arterial strain.",
    alternative: "Grilled Tofu Lettuce Wrap / Chicken Breast Wrap",
    alternativeCalories: 240
  },
  { 
    id: "db_17", 
    name: "Gulab Jamun (2 pieces)", 
    calories: 350, protein: 4, fat: 12, carbs: 55, sugar: 48, 
    category: "Fast Food & Sweets",
    isJunk: true,
    warning: "Deep-fried dough balls saturated in simple sucrose syrup. Spikes blood glucose and promotes fast fat storage.",
    alternative: "Cardamom Fruit Skewers with Honey",
    alternativeCalories: 90
  },
  { 
    id: "db_18", 
    name: "Double Chocolate Muffin", 
    calories: 450, protein: 6, fat: 22, carbs: 58, sugar: 34, 
    category: "Fast Food & Sweets",
    isJunk: true,
    warning: "Refined white flour with high trans-fats and extensive processed white sugar. High empty calorie density.",
    alternative: "Oatmeal Banana Honey Muffin",
    alternativeCalories: 140
  },
  { 
    id: "db_37", 
    name: "Samosa (1 medium size)", 
    calories: 260, protein: 4, fat: 16, carbs: 24, sugar: 1, 
    category: "Fast Food & Sweets",
    isJunk: true,
    warning: "Deep-fried in repeatedly heated oils, creating harmful lipid peroxides and heavy inflammatory indices.",
    alternative: "Roasted Masala Makhana (Foxnuts)",
    alternativeCalories: 95
  },
  { 
    id: "db_38", 
    name: "French Fries (Large serving)", 
    calories: 420, protein: 5, fat: 20, carbs: 54, sugar: 0, 
    category: "Fast Food & Sweets",
    isJunk: true,
    warning: "Ultra-processed potatoes fried in high-omega-6 seed oils. Promotes tissue inflammation and heavy sodium loading.",
    alternative: "Air-fried Sweet Potato Sticks",
    alternativeCalories: 130
  },
  { 
    id: "db_39", 
    name: "Potato Chips (1 bag / 50g)", 
    calories: 270, protein: 3, fat: 18, carbs: 25, sugar: 0, 
    category: "Fast Food & Sweets",
    isJunk: true,
    warning: "Heavily salted, low-satiety refined carb. Disrupts normal brain satiety hormones and drives overconsumption.",
    alternative: "Baked Kale Chips or Air-Popped Popcorn",
    alternativeCalories: 75
  },
  { 
    id: "db_40", 
    name: "Chocolate Glazed Donut", 
    calories: 310, protein: 3, fat: 17, carbs: 36, sugar: 22, 
    category: "Fast Food & Sweets",
    isJunk: true,
    warning: "Refined sugar combined with industrial shortening, promoting gut bacterial imbalance and sugar crashes.",
    alternative: "Fresh Baked Oats with Cinnamon",
    alternativeCalories: 120
  },
  { 
    id: "db_41", 
    name: "Crispy Fried Chicken (2 pcs)", 
    calories: 520, protein: 28, fat: 34, carbs: 26, sugar: 1, 
    category: "Fast Food & Sweets",
    isJunk: true,
    warning: "Thick flour batter absorbing high quantities of saturated oil. Generates excessive metabolic oxidation.",
    alternative: "Oven Baked Rosemary Chicken Breast",
    alternativeCalories: 220
  },

  // Juices & Drinks
  { id: "db_19", name: "Fresh Apple Juice (250ml)", calories: 115, protein: 0, fat: 0, carbs: 28, sugar: 24, category: "Drinks & Juices" },
  { id: "db_20", name: "Mango Lassi (1 glass)", calories: 240, protein: 6, fat: 4, carbs: 44, sugar: 38, category: "Drinks & Juices" },
  { 
    id: "db_21", 
    name: "Sweetened Carbonated Cola (330ml)", 
    calories: 140, protein: 0, fat: 0, carbs: 39, sugar: 39, 
    category: "Drinks & Juices",
    isJunk: true,
    warning: "Contains roughly 10 teaspoons of high-fructose corn syrup with zero natural fiber, leading to instant liver strain.",
    alternative: "Fresh Sparkling Coconut Water with Lime",
    alternativeCalories: 25
  },
  { id: "db_22", name: "Masala Chai with Milk & Sugar (1 cup)", calories: 90, protein: 3, fat: 2, carbs: 15, sugar: 12, category: "Drinks & Juices" },
  { id: "db_23", name: "Black Coffee / Espresso (no sugar)", calories: 2, protein: 0, fat: 0, carbs: 0, sugar: 0, category: "Drinks & Juices" },
  { id: "db_24", name: "Whole Cow's Milk (250ml)", calories: 150, protein: 8, fat: 8, carbs: 12, sugar: 12, category: "Drinks & Juices" },
  { id: "db_25", name: "Skimmed Milk (250ml)", calories: 90, protein: 8, fat: 0, carbs: 12, sugar: 12, category: "Drinks & Juices" },
  { id: "db_26", name: "Filter Coffee with Milk & Sugar", calories: 110, protein: 4, fat: 3, carbs: 16, sugar: 14, category: "Drinks & Juices" },
  { 
    id: "db_42", 
    name: "Red Bull / Energy Drink (250ml)", 
    calories: 115, protein: 0, fat: 0, carbs: 28, sugar: 27, 
    category: "Drinks & Juices",
    isJunk: true,
    warning: "Synthetic caffeine overload paired with industrial sweetening agents. Creates adrenal strain and hydration deficit.",
    alternative: "Cold Brew Iced Matcha Tea",
    alternativeCalories: 15
  }
];

interface FoodDatabaseProps {
  stats: DailyHealthStats;
  onUpdateStats: (newStats: DailyHealthStats) => void;
}

export default function FoodDatabase({ stats, onUpdateStats }: FoodDatabaseProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedMealSession, setSelectedMealSession] = useState<"Breakfast" | "Lunch" | "Dinner" | "Snack">("Lunch");
  const [showJunkInsights, setShowJunkInsights] = useState(true);
  const [expandedWarningId, setExpandedWarningId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "warning" | "info" } | null>(null);

  // Filtering database
  const categories = ["All", "Indian Food", "International Food", "Dry Fruits", "Fast Food & Sweets", "Drinks & Juices", "⚠️ Junk Foods"];

  const filteredFoods = FOOD_DATABASE.filter((food) => {
    const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeCategory === "⚠️ Junk Foods") {
      return matchesSearch && food.isJunk;
    }
    const matchesCategory = activeCategory === "All" || food.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const triggerToast = (message: string, type: "success" | "warning" | "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Log to Diet from DB list
  const logDbFoodToDiet = (food: ExtendedFoodItem, logAlternative: boolean = false) => {
    const finalFoodName = logAlternative && food.alternative ? food.alternative : food.name;
    const finalCalories = logAlternative && food.alternativeCalories ? food.alternativeCalories : food.calories;
    const finalIsJunk = logAlternative ? false : (food.isJunk || false);

    // Calculate approximate macro scaling if alternative logged
    const scaling = logAlternative ? (food.alternativeCalories || 100) / food.calories : 1;
    const finalProtein = Math.round(food.protein * scaling);
    const finalCarbs = Math.round(food.carbs * scaling * (logAlternative ? 0.5 : 1)); // low carb swaps
    const finalFat = Math.round(food.fat * scaling * (logAlternative ? 0.3 : 1)); // low fat swaps
    const finalSugar = logAlternative ? 1 : food.sugar;

    const updatedStats: DailyHealthStats = {
      ...stats,
      caloriesConsumed: stats.caloriesConsumed + finalCalories,
      proteinConsumed: stats.proteinConsumed + finalProtein,
      carbsConsumed: stats.carbsConsumed + finalCarbs,
      fatsConsumed: stats.fatsConsumed + finalFat,
      sugarConsumed: stats.sugarConsumed + finalSugar,
      junkFoods: finalIsJunk ? [...stats.junkFoods, finalFoodName] : stats.junkFoods,
    };

    // Recalculate wellness score
    let tempScore = 100;
    const calDiff = Math.abs(updatedStats.caloriesConsumed - updatedStats.caloriesGoal);
    if (calDiff > 250) tempScore -= Math.round((calDiff - 250) / 20);
    if (updatedStats.sugarConsumed > updatedStats.sugarGoal) tempScore -= Math.round((updatedStats.sugarConsumed - updatedStats.sugarGoal) * 2);
    if (updatedStats.proteinConsumed < updatedStats.proteinGoal * 0.8) tempScore -= 12;
    if (updatedStats.junkFoods.length > 0) tempScore -= (updatedStats.junkFoods.length * 4);

    updatedStats.score = Math.max(30, Math.min(100, tempScore));

    onUpdateStats(updatedStats);

    if (finalIsJunk) {
      triggerToast(
        `Logged "${finalFoodName}" (${finalCalories} kcal). Saturated fats/sugar subtracted 4 points from your Daily Wellness Score! Try a swap next time.`,
        "warning"
      );
    } else {
      triggerToast(
        `Successfully logged clean "${finalFoodName}" (${finalCalories} kcal) to your diet! Outstanding choice for your physical biometrics.`,
        "success"
      );
    }
  };

  // Compute stats on processed items consumed today
  const junkFoodsLoggedToday = stats.junkFoods || [];
  const junkCount = junkFoodsLoggedToday.length;

  return (
    <div className="space-y-6" id="food-database-wrapper">
      
      {/* Floating custom high-end Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm bg-slate-900 border border-slate-800 text-white p-4 rounded-2xl shadow-2xl flex items-start gap-3"
            id="db-app-toast"
          >
            <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${
              toast.type === "success" 
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" 
                : toast.type === "warning"
                ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                : "bg-blue-500/15 text-blue-400 border border-blue-500/30"
            }`}>
              {toast.type === "success" ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            </div>
            <div className="flex-1">
              <h5 className="font-extrabold text-xs text-slate-200 uppercase tracking-wider">
                {toast.type === "success" ? "System Logged Successfully" : "Processed Food Alert"}
              </h5>
              <p className="text-slate-400 text-xs mt-0.5 font-medium leading-relaxed">{toast.message}</p>
            </div>
            <button 
              onClick={() => setToast(null)}
              className="text-slate-500 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
              <span>📚 Nutrition & Calories Library</span>
              <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-black uppercase rounded-full tracking-widest animate-pulse">
                Live Analysis
              </span>
            </h2>
            <p className="text-slate-400 text-xs mt-1 font-medium">Explore calorie counts, complete macro ratios, and healthy swaps for processed foodies.</p>
          </div>
          
          <button
            onClick={() => setShowJunkInsights(!showJunkInsights)}
            className="self-start md:self-auto px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 hover:text-slate-900 font-extrabold text-[11px] rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 text-indigo-500" />
            <span>{showJunkInsights ? "Hide Junk Advisory Console" : "Show Junk Advisory Console"}</span>
          </button>
        </div>

        {/* Search Input and Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mt-6">
          <div className="md:col-span-8 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search chicken biryani, samosa, french fries, cola..."
              className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 text-xs md:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="food-search-query"
            />
          </div>

          <div className="md:col-span-4 flex gap-2 items-center">
            <label className="text-xs font-black text-slate-500 shrink-0 uppercase tracking-wider">Log Session:</label>
            <select
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-extrabold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
              value={selectedMealSession}
              onChange={(e) => setSelectedMealSession(e.target.value as any)}
              id="db-log-session-select"
            >
              <option value="Breakfast">🍳 Breakfast</option>
              <option value="Lunch">🍲 Lunch</option>
              <option value="Dinner">🥗 Dinner</option>
              <option value="Snack">🍎 Snack</option>
            </select>
          </div>
        </div>

        {/* Category filter pills */}
        <div className="flex flex-wrap gap-1.5 mt-5 animate-fade-in" id="category-filter-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                activeCategory === cat
                  ? cat === "⚠️ Junk Foods"
                    ? "bg-rose-500 text-white"
                    : "bg-slate-900 text-white"
                  : cat === "⚠️ Junk Foods"
                  ? "bg-rose-50 hover:bg-rose-100/70 border border-rose-100 text-rose-600"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600"
              }`}
              id={`cat-pill-${cat.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Collapsible Junk Food Advisory Console */}
      <AnimatePresence>
        {showJunkInsights && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-slate-950 border border-slate-850 rounded-3xl p-5 md:p-6 text-white relative shadow-xl" id="junk-advisory-console">
              <div className="absolute top-0 right-0 w-40 h-40 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-start gap-3 border-b border-slate-900 pb-4 mb-4">
                <div className="w-10 h-10 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center justify-center text-rose-400">
                  <AlertTriangle className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm md:text-base text-white">Processed Foods Warning Center</h3>
                  <p className="text-slate-400 text-xs font-semibold mt-0.5">Understand how empty caloric values impact systemic insulin and your overall Wellness Score.</p>
                </div>
              </div>

              {/* Dynamic Health Feedback dependent on logged junk foods today */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-8 space-y-2">
                  <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest block">Metabolic Feedback Today</span>
                  
                  {junkCount === 0 ? (
                    <div className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl">
                      <p className="text-xs font-extrabold text-emerald-400 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" /> 
                        Clean Eating Streak! Zero processed items consumed today.
                      </p>
                      <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                        Your metabolic rate is optimized, insulin levels are stable, and hydration efficiency is peak. Keep this up to protect your cellular biometrics score.
                      </p>
                    </div>
                  ) : junkCount <= 2 ? (
                    <div className="p-3 bg-amber-500/5 border border-amber-500/15 rounded-xl">
                      <p className="text-xs font-extrabold text-amber-400 flex items-center gap-1.5">
                        <TrendingDown className="w-4 h-4" />
                        Moderate Processed Foods Logged ({junkCount} item{junkCount > 1 ? "s" : ""})
                      </p>
                      <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                        Currently logged: <span className="text-slate-300 font-bold">{junkFoodsLoggedToday.join(", ")}</span>. These contain hydrogenated oils or processed sucrose. Increase water intake by 0.5L to flush excess sodium!
                      </p>
                    </div>
                  ) : (
                    <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl">
                      <p className="text-xs font-extrabold text-rose-400 flex items-center gap-1.5">
                        <TrendingDown className="w-4 h-4" />
                        Metabolic Overload Alert ({junkCount} items logged)
                      </p>
                      <p className="text-slate-300 text-[11px] mt-1 leading-relaxed">
                        Heavy inflammatory load detected from ultra-processed foodies: <span className="font-extrabold">{junkFoodsLoggedToday.join(", ")}</span>. Your wellness index score has dropped by {junkCount * 4} points today. We recommend high-fiber greens, 3 litres of hydration, and a 20-minute post-meal walk.
                      </p>
                    </div>
                  )}
                </div>

                <div className="md:col-span-4 bg-slate-900 border border-slate-850 p-4 rounded-2xl text-center space-y-1">
                  <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block">Score Penalty</span>
                  <div className="text-3xl font-black text-rose-500">-{junkCount * 4} <span className="text-xs font-bold text-slate-400">pts</span></div>
                  <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">Each processed food item logs a mandatory 4-point penalty on daily cardiovascular score calculation.</p>
                </div>
              </div>

              {/* Informative educational breakdown of junk food damage */}
              <div className="mt-4 pt-4 border-t border-slate-900 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-slate-900/40 rounded-xl space-y-1">
                  <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">🌭 Trans-Fats</div>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Oxidized vegetable oils logged in deep frying cause arterial stiffness and promote vascular plaque buildup.</p>
                </div>
                <div className="p-3 bg-slate-900/40 rounded-xl space-y-1">
                  <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">🍭 Sugar Spikes</div>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Simple sugars cause violent insulin spikes, resulting in massive energy crashes and cellular glycogen overload.</p>
                </div>
                <div className="p-3 bg-slate-900/40 rounded-xl space-y-1">
                  <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">🍕 Satiety Deficit</div>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Refined wheat lacks nutritional fiber, failing to trigger stretch receptors in stomach, causing immediate hunger spikes.</p>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid of Food Items with Specific Warning / Alternative triggers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="db-foods-grid">
        {filteredFoods.map((food) => {
          const isJunkFood = food.isJunk || false;
          const isWarningExpanded = expandedWarningId === food.id;

          return (
            <div
              key={food.id}
              className={`bg-white border rounded-3xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all ${
                isJunkFood 
                  ? "border-rose-100 hover:border-rose-300 bg-rose-50/10" 
                  : "border-slate-100 hover:border-slate-200"
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md ${
                    isJunkFood 
                      ? "bg-rose-500/10 text-rose-600 border border-rose-500/20 animate-pulse" 
                      : "bg-slate-100 text-slate-500"
                  }`}>
                    {isJunkFood ? "⚠️ Processed Junk" : food.category}
                  </span>
                  
                  <span className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                    isJunkFood
                      ? "text-rose-600 bg-rose-50 border border-rose-100"
                      : "text-emerald-700 bg-emerald-50 border border-emerald-100"
                  }`}>
                    {food.calories} kcal
                  </span>
                </div>

                <h4 className="font-extrabold text-slate-850 text-base mt-2">{food.name}</h4>

                {/* Macro information display */}
                <div className="grid grid-cols-4 gap-1.5 mt-4 text-center">
                  <div className="p-1.5 bg-slate-50 border border-slate-100 rounded-xl">
                    <div className="text-[8px] font-bold text-slate-400 uppercase">Prot</div>
                    <div className="text-xs font-black text-slate-700">{food.protein}g</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 border border-slate-100 rounded-xl">
                    <div className="text-[8px] font-bold text-slate-400 uppercase">Carb</div>
                    <div className="text-xs font-black text-slate-700">{food.carbs}g</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 border border-slate-100 rounded-xl">
                    <div className="text-[8px] font-bold text-slate-400 uppercase">Fat</div>
                    <div className="text-xs font-black text-slate-700">{food.fat}g</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 border border-slate-100 rounded-xl">
                    <div className="text-[8px] font-bold text-slate-400 uppercase">Sugar</div>
                    <div className={`text-xs font-black ${food.sugar > 15 ? "text-rose-600" : "text-slate-700"}`}>
                      {food.sugar}g
                    </div>
                  </div>
                </div>

                {/* Specific Warn Information for Junk Foods */}
                {isJunkFood && (
                  <div className="mt-4 pt-3 border-t border-dashed border-slate-200">
                    <button
                      onClick={() => setExpandedWarningId(isWarningExpanded ? null : food.id)}
                      className="w-full flex items-center justify-between text-[11px] font-black text-rose-600 hover:text-rose-700 transition-all cursor-pointer uppercase tracking-wider"
                    >
                      <span className="flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        View Health Hazard Warn Info
                      </span>
                      <span>{isWarningExpanded ? "▲" : "▼"}</span>
                    </button>

                    <AnimatePresence>
                      {isWarningExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-2.5 space-y-2 text-xs text-slate-600 bg-rose-50/50 p-3 rounded-xl border border-rose-100"
                        >
                          <p className="font-medium leading-relaxed italic text-slate-600">
                            "{food.warning}"
                          </p>
                          
                          {food.alternative && (
                            <div className="border-t border-rose-100/50 pt-2 space-y-1">
                              <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest block">
                                💡 Recommended Smart Swap:
                              </span>
                              <div className="flex justify-between items-center gap-2">
                                <span className="font-extrabold text-slate-800 text-[11px]">
                                  {food.alternative}
                                </span>
                                <span className="shrink-0 text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                                  {food.alternativeCalories} kcal
                                </span>
                              </div>
                              <button
                                onClick={() => logDbFoodToDiet(food, true)}
                                className="w-full mt-2 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-[10px] rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer uppercase tracking-wider"
                              >
                                <RefreshCw className="w-3 h-3" /> Log Smart Swap Instead
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex justify-between items-center gap-2">
                <span className="text-[10px] text-slate-400 italic font-semibold flex items-center gap-1 shrink-0">
                  <Info className="w-3 h-3 text-slate-400" />
                  1 Serving
                </span>

                <div className="flex gap-1.5 items-center">
                  {isJunkFood && food.alternative && !isWarningExpanded && (
                    <button
                      onClick={() => setExpandedWarningId(food.id)}
                      className="px-2.5 py-1.5 border border-emerald-200 hover:border-emerald-500 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-black rounded-xl transition-all cursor-pointer flex items-center gap-0.5"
                      title="View Healthier Alternative swap"
                    >
                      <Sparkles className="w-3 h-3 text-emerald-500" />
                      Swap
                    </button>
                  )}
                  
                  <button
                    onClick={() => logDbFoodToDiet(food, false)}
                    className={`px-3.5 py-1.5 text-[11px] font-black rounded-xl transition-all flex items-center gap-1 cursor-pointer ${
                      isJunkFood
                        ? "bg-rose-600 hover:bg-rose-700 text-white"
                        : "bg-slate-900 hover:bg-slate-800 text-white"
                    }`}
                    id={`add-db-food-${food.id}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Log {isJunkFood ? "Junk" : "Food"}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredFoods.length === 0 && (
          <div className="col-span-full py-16 text-center bg-white border border-slate-100 rounded-3xl" id="no-foods-state">
            <p className="text-slate-400 text-sm font-semibold">No food items found matching your search parameter.</p>
          </div>
        )}
      </div>
    </div>
  );
}

