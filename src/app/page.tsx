"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FoodItem,
  FoodAnalysisResult,
  MealType,
  MEAL_ORDER,
  DEFAULT_GOALS,
  DailyGoals,
} from "@/lib/types";
import {
  getFoodItemsByDate,
  addFoodItem,
  deleteFoodItem,
  getProfile,
  todayStr,
  formatDate,
} from "@/lib/storage";
import { calcTotals, generateId } from "@/lib/utils";
import CalorieSummary from "@/components/CalorieSummary";
import MealSection from "@/components/MealSection";
import AddFoodModal from "@/components/AddFoodModal";

export default function TodayPage() {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [goals, setGoals] = useState<DailyGoals>(DEFAULT_GOALS);
  const [showModal, setShowModal] = useState(false);
  const [modalMeal, setModalMeal] = useState<MealType>("breakfast");
  const [mounted, setMounted] = useState(false);
  const today = todayStr();

  const loadData = useCallback(() => {
    setItems(getFoodItemsByDate(today));
    const profile = getProfile();
    setGoals(profile.goals);
  }, [today]);

  useEffect(() => {
    setMounted(true);
    loadData();
  }, [loadData]);

  function openAddModal(meal: MealType) {
    setModalMeal(meal);
    setShowModal(true);
  }

  function handleAdd(result: FoodAnalysisResult, meal: MealType) {
    const newItem: FoodItem = {
      id: generateId(),
      name: result.name,
      description: "",
      calories: result.calories,
      protein: result.protein,
      carbs: result.carbs,
      fat: result.fat,
      servingSize: result.servingSize,
      meal,
      timestamp: new Date().toISOString(),
      date: today,
    };
    addFoodItem(newItem);
    loadData();
  }

  function handleDelete(id: string) {
    deleteFoodItem(id);
    loadData();
  }

  const totals = calcTotals(items);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 space-y-4">
      {/* Header */}
      <div className="flex items-baseline justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Today</h1>
          <p className="text-sm text-gray-400 mt-0.5">{formatDate(today)}</p>
        </div>
        <button
          onClick={() => openAddModal("snacks")}
          className="w-10 h-10 bg-brand-500 text-white rounded-full flex items-center justify-center hover:bg-brand-600 active:scale-95 transition-all shadow-md shadow-brand-200"
          title="Add food"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Summary */}
      <CalorieSummary totals={totals} goals={goals} />

      {/* Meal sections */}
      {MEAL_ORDER.map((meal) => (
        <MealSection
          key={meal}
          meal={meal}
          items={items}
          onAdd={openAddModal}
          onDelete={handleDelete}
        />
      ))}

      {/* Empty state */}
      {items.length === 0 && (
        <div className="text-center py-8 px-4">
          <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-gray-700 mb-1">Start your food journal</h3>
          <p className="text-sm text-gray-400 mb-4 max-w-xs mx-auto">
            Tap <strong>+ Add</strong> on any meal or the button above. Just type what you ate — AI handles the rest.
          </p>
          <button
            onClick={() => openAddModal("breakfast")}
            className="px-5 py-2.5 bg-brand-500 text-white rounded-xl text-sm font-medium hover:bg-brand-600 transition-colors"
          >
            Log your first meal
          </button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <AddFoodModal
          defaultMeal={modalMeal}
          onAdd={handleAdd}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
