import { FoodItem, DailyGoals, MealType } from "./types";

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export interface DailyTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function calcTotals(items: FoodItem[]): DailyTotals {
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function calcMealTotals(
  items: FoodItem[],
  meal: MealType
): DailyTotals {
  return calcTotals(items.filter((i) => i.meal === meal));
}

export function pct(value: number, goal: number): number {
  if (goal === 0) return 0;
  return Math.min(100, Math.round((value / goal) * 100));
}

export function remaining(goals: DailyGoals, totals: DailyTotals) {
  return {
    calories: Math.max(0, goals.calories - totals.calories),
    protein: Math.max(0, goals.protein - totals.protein),
    carbs: Math.max(0, goals.carbs - totals.carbs),
    fat: Math.max(0, goals.fat - totals.fat),
  };
}

export function formatNum(n: number): string {
  return n.toLocaleString("en-US");
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/** Returns a friendly relative date label. */
export function relativeDateLabel(dateStr: string, todayStr: string): string {
  if (dateStr === todayStr) return "Today";
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = yesterday.toISOString().split("T")[0];
  if (dateStr === yStr) return "Yesterday";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
