"use client";

import { FoodItem, MealType, MEAL_LABELS } from "@/lib/types";
import { calcMealTotals } from "@/lib/utils";
import FoodEntry from "./FoodEntry";

interface Props {
  meal: MealType;
  items: FoodItem[];
  onAdd: (meal: MealType) => void;
  onDelete: (id: string) => void;
}

export default function MealSection({ meal, items, onAdd, onDelete }: Props) {
  const mealItems = items.filter((i) => i.meal === meal);
  const totals = calcMealTotals(items, meal);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-800">{MEAL_LABELS[meal]}</h3>
          {mealItems.length > 0 && (
            <span className="text-xs text-gray-400 font-medium">
              {totals.calories} cal
            </span>
          )}
        </div>
        <button
          onClick={() => onAdd(meal)}
          className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 transition-colors py-1 px-2 rounded-lg hover:bg-brand-50"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          Add
        </button>
      </div>

      {/* Items */}
      <div className="px-4">
        {mealItems.length === 0 ? (
          <button
            onClick={() => onAdd(meal)}
            className="w-full py-4 text-sm text-gray-300 hover:text-gray-400 transition-colors text-left"
          >
            Tap + Add to log your {MEAL_LABELS[meal].toLowerCase()}…
          </button>
        ) : (
          <div className="divide-y divide-gray-50">
            {mealItems.map((item) => (
              <FoodEntry key={item.id} item={item} onDelete={onDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
