"use client";

import { useState, useRef, useEffect } from "react";
import { FoodAnalysisResult, MealType, MEAL_LABELS, MEAL_ORDER } from "@/lib/types";

interface Props {
  defaultMeal: MealType;
  onAdd: (result: FoodAnalysisResult, meal: MealType) => void;
  onClose: () => void;
}

type Step = "input" | "analyzing" | "result" | "error";

export default function AddFoodModal({ defaultMeal, onAdd, onClose }: Props) {
  const [step, setStep] = useState<Step>("input");
  const [description, setDescription] = useState("");
  const [meal, setMeal] = useState<MealType>(defaultMeal);
  const [result, setResult] = useState<FoodAnalysisResult | null>(null);
  const [error, setError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  async function analyze() {
    if (!description.trim()) return;
    setStep("analyzing");
    setError("");
    try {
      const res = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: description.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResult(data as FoodAnalysisResult);
      setStep("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("error");
    }
  }

  function handleAdd() {
    if (result) {
      onAdd(result, meal);
      onClose();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && step === "input") {
      analyze();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div className="relative bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-lg mx-0 sm:mx-4 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        <div className="p-5 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Add Food</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Meal selector */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {MEAL_ORDER.map((m) => (
              <button
                key={m}
                onClick={() => setMeal(m)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  meal === m
                    ? "bg-brand-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {MEAL_LABELS[m]}
              </button>
            ))}
          </div>

          {/* Input step */}
          {(step === "input" || step === "analyzing") && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  What did you eat?
                </label>
                <textarea
                  ref={textareaRef}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. 2 scrambled eggs with toast and orange juice"
                  rows={3}
                  disabled={step === "analyzing"}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-400 resize-none disabled:opacity-60 disabled:bg-gray-50"
                />
                <p className="text-xs text-gray-400 mt-1">⌘↵ to analyze</p>
              </div>
              <button
                onClick={analyze}
                disabled={!description.trim() || step === "analyzing"}
                className="w-full py-3 bg-brand-500 text-white rounded-xl font-medium text-sm hover:bg-brand-600 active:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {step === "analyzing" ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Analyzing…
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    Analyze with AI
                  </>
                )}
              </button>
            </div>
          )}

          {/* Result step */}
          {step === "result" && result && (
            <div className="space-y-4">
              <div className="bg-brand-50 rounded-xl p-4 space-y-3">
                <div>
                  <p className="text-base font-semibold text-gray-900">{result.name}</p>
                  {result.servingSize && (
                    <p className="text-xs text-gray-500 mt-0.5">{result.servingSize}</p>
                  )}
                </div>

                {/* Calorie hero */}
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-brand-700">{result.calories}</span>
                  <span className="text-sm text-brand-600">calories</span>
                </div>

                {/* Macros */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Protein", value: result.protein, color: "text-blue-600", bg: "bg-blue-50" },
                    { label: "Carbs", value: result.carbs, color: "text-amber-600", bg: "bg-amber-50" },
                    { label: "Fat", value: result.fat, color: "text-rose-600", bg: "bg-rose-50" },
                  ].map(({ label, value, color, bg }) => (
                    <div key={label} className={`${bg} rounded-lg p-2.5 text-center`}>
                      <p className={`text-lg font-bold ${color}`}>{value}g</p>
                      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>

                {result.notes && (
                  <p className="text-xs text-gray-500 flex gap-1.5 items-start">
                    <svg className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {result.notes}
                  </p>
                )}

                <div className="flex items-center gap-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    result.confidence === "high" ? "bg-green-400" :
                    result.confidence === "medium" ? "bg-yellow-400" : "bg-orange-400"
                  }`} />
                  <span className="text-xs text-gray-400 capitalize">{result.confidence} confidence</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => { setStep("input"); setResult(null); }}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={handleAdd}
                  className="flex-1 py-2.5 bg-brand-500 text-white rounded-xl text-sm font-semibold hover:bg-brand-600 transition-colors"
                >
                  Add to Journal
                </button>
              </div>
            </div>
          )}

          {/* Error step */}
          {step === "error" && (
            <div className="space-y-3">
              <div className="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
                <p className="font-medium">Couldn&apos;t analyze food</p>
                <p className="mt-1 text-red-500 text-xs">{error}</p>
              </div>
              <button
                onClick={() => setStep("input")}
                className="w-full py-3 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
