"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FoodItem, MEAL_LABELS, MealType, MEAL_ORDER } from "@/lib/types";
import {
  getFoodItems,
  getDatesWithLogs,
  todayStr,
  formatDate,
} from "@/lib/storage";
import { calcTotals, relativeDateLabel, formatNum } from "@/lib/utils";

interface DayLog {
  date: string;
  items: FoodItem[];
  totals: ReturnType<typeof calcTotals>;
}

export default function HistoryPage() {
  const [logs, setLogs] = useState<DayLog[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const today = todayStr();

  useEffect(() => {
    setMounted(true);
    const allItems = getFoodItems();
    const dates = getDatesWithLogs();
    const result: DayLog[] = dates
      .filter((d) => d !== today) // today is on Today page
      .map((date) => {
        const items = allItems.filter((i) => i.date === date);
        return { date, items, totals: calcTotals(items) };
      });
    setLogs(result);
  }, [today]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="px-4 pt-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">History</h1>
        <p className="text-sm text-gray-400 mb-8">Your past food logs</p>
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-400 text-sm">No history yet.</p>
          <p className="text-gray-300 text-xs mt-1">Start logging food on the Today tab.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-0.5">History</h1>
        <p className="text-sm text-gray-400">{logs.length} days logged</p>
      </div>

      {logs.map((log) => {
        const isOpen = expanded === log.date;
        const label = relativeDateLabel(log.date, today);

        return (
          <div key={log.date} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Day header */}
            <button
              className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
              onClick={() => setExpanded(isOpen ? null : log.date)}
            >
              <div>
                <p className="font-semibold text-gray-800 text-sm">{label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{formatDate(log.date)}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{formatNum(log.totals.calories)}</p>
                  <p className="text-xs text-gray-400">cal</p>
                </div>
                <svg
                  className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </button>

            {/* Macro row */}
            <div className="px-4 pb-3 -mt-1 flex gap-3">
              <span className="text-xs text-blue-500">P {log.totals.protein}g</span>
              <span className="text-xs text-amber-500">C {log.totals.carbs}g</span>
              <span className="text-xs text-rose-500">F {log.totals.fat}g</span>
              <span className="text-xs text-gray-400 ml-auto">{log.items.length} items</span>
            </div>

            {/* Expanded detail */}
            {isOpen && (
              <div className="border-t border-gray-50">
                {MEAL_ORDER.map((meal: MealType) => {
                  const mealItems = log.items.filter((i) => i.meal === meal);
                  if (mealItems.length === 0) return null;
                  const mealCals = mealItems.reduce((s, i) => s + i.calories, 0);
                  return (
                    <div key={meal} className="px-4 py-3 border-b border-gray-50 last:border-0">
                      <div className="flex justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          {MEAL_LABELS[meal]}
                        </span>
                        <span className="text-xs text-gray-400">{mealCals} cal</span>
                      </div>
                      <div className="space-y-1.5">
                        {mealItems.map((item) => (
                          <div key={item.id} className="flex justify-between">
                            <div className="flex-1 min-w-0 pr-2">
                              <p className="text-sm text-gray-700 truncate">{item.name}</p>
                              {item.servingSize && (
                                <p className="text-xs text-gray-400">{item.servingSize}</p>
                              )}
                            </div>
                            <span className="text-sm font-medium text-gray-600 flex-shrink-0">
                              {item.calories} cal
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      <div className="text-center py-4">
        <Link href="/" className="text-sm text-brand-500 font-medium hover:text-brand-600">
          ← Back to Today
        </Link>
      </div>
    </div>
  );
}
