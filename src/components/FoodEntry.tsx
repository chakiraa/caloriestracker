"use client";

import { useState } from "react";
import { FoodItem } from "@/lib/types";

interface Props {
  item: FoodItem;
  onDelete: (id: string) => void;
}

export default function FoodEntry({ item, onDelete }: Props) {
  const [showDetails, setShowDetails] = useState(false);
  const [confirming, setConfirming] = useState(false);

  function handleDelete() {
    if (confirming) {
      onDelete(item.id);
    } else {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
    }
  }

  return (
    <div className="group flex items-start gap-3 py-3 px-1">
      <button
        onClick={() => setShowDetails(!showDetails)}
        className="flex-1 text-left"
      >
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0 pr-2">
            <p className="text-sm font-medium text-gray-800 leading-tight">
              {item.name}
            </p>
            {item.servingSize && (
              <p className="text-xs text-gray-400 mt-0.5">{item.servingSize}</p>
            )}
            {showDetails && (
              <div className="flex gap-3 mt-2 text-xs text-gray-500">
                <span className="text-blue-500">P {item.protein}g</span>
                <span className="text-amber-500">C {item.carbs}g</span>
                <span className="text-rose-500">F {item.fat}g</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-sm font-semibold text-gray-700">
              {item.calories}
            </span>
            <span className="text-xs text-gray-400">cal</span>
          </div>
        </div>
      </button>
      <button
        onClick={handleDelete}
        className={`flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full transition-colors mt-0.5 ${
          confirming
            ? "bg-red-100 text-red-500"
            : "text-gray-300 hover:text-red-400 hover:bg-red-50 opacity-0 group-hover:opacity-100"
        }`}
        title={confirming ? "Tap again to confirm" : "Delete"}
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d={confirming
              ? "M6 18L18 6M6 6l12 12"
              : "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"}
          />
        </svg>
      </button>
    </div>
  );
}
