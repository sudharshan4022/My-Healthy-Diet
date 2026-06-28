export interface UserProfile {
  name: string;
  age: number;
  gender: string;
  height: number; // in cm
  weight: number; // in kg
  goal: "Weight Loss" | "Maintain Weight" | "Muscle Gain" | "Improve Fitness";
  activity: "Sedentary" | "Moderate" | "Very Active";
  dietType: "Vegetarian" | "Non-Vegetarian" | "Vegan";
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number; // in grams
  fat: number; // in grams
  carbs: number; // in grams
  sugar: number; // in grams
  category: string;
}

export interface LoggedMeal {
  id: string;
  mealType: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  sugar: number;
  timestamp: string;
}

export interface DailyHealthStats {
  score: number;
  caloriesGoal: number;
  caloriesConsumed: number;
  proteinGoal: number;
  proteinConsumed: number;
  carbsGoal: number;
  carbsConsumed: number;
  fatsGoal: number;
  fatsConsumed: number;
  sugarGoal: number; // maximum limit
  sugarConsumed: number;
  waterGoal: number; // in Litres
  waterConsumed: number;
  stepsGoal: number;
  stepsCompleted: number;
  sleepGoal: number; // in Hours
  sleepDuration: number; // in Hours (e.g. 7.75 for 7h 45m)
  fruitsGoal: number; // servings
  fruitsConsumed: number;
  vegetablesGoal: number; // grams
  vegetablesConsumed: number;
  dryFruitsGoal: number; // grams
  dryFruitsConsumed: number;
  junkFoods: string[];
  exerciseGoal: number; // minutes
  exerciseMinutes: number;
  sodiumIntake: "Healthy" | "Slightly High" | "Excessive";
  fiberIntake: "Good" | "Needs Improvement" | "Excellent";
  potassiumIntake: "Healthy" | "Needs Improvement" | "Good";
}

export interface ChartDataPoint {
  date: string;
  calories: number;
  caloriesTarget: number;
  weight: number;
  water: number;
  steps: number;
  sleep: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar: number;
}

export interface MealPlanDay {
  breakfast: { name: string; calories: number; protein: string; description: string };
  lunch: { name: string; calories: number; protein: string; description: string };
  dinner: { name: string; calories: number; protein: string; description: string };
  snacks: { name: string; calories: number; protein: string; description: string };
  coachAdvice: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  progress: number; // percentage
}
