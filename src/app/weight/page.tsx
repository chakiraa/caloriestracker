"use client";

import { useState, useEffect } from "react";
import { WeightEntry } from "@/lib/types";
import {
  getWeightEntries,
  addWeightEntry,
  deleteWeightEntry,
  todayStr,
  formatDate,
} from "@/lib/storage";
import { generateId } from "@/lib/utils";

export default function WeightPage() {
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [weight, setWeight] = useState("");
  const [unit, setUnit] = useState<"lbs" | "kg">("lbs");
  const [mounted, setMounted] = useState(false);
  const [saved, setSaved] = useState(false);
  const today = todayStr();

  function load() {
    const all = getWeightEntries();
    setEntries([...all].reverse()); // newest first
    // Pre-fill with today's entry if exists
    const todayEntry = all.find((e) => e.date === today);
    if (todayEntry) {
      setWeight(String(todayEntry.weight));
      setUnit(todayEntry.unit);
    }
  }

  useEffect(() => {
    setMounted(true);
    load();
  }, []);

  function handleSave() {
    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0) return;
    const entry: WeightEntry = {
      id: generateId(),
      weight: w,
      unit,
      date: today,
      timestamp: new Date().toISOString(),
    };
    addWeightEntry(entry);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    load();
  }

  function handleDelete(id: string) {
    deleteWeightEntry(id);
    load();
  }

  const recentEntries = entries.slice(0, 30);

  // Simple sparkline data
  const sparkData = recentEntries.slice(0, 14).reverse();
  const weights = sparkData.map((e) => e.weight);
  const minW = Math.min(...weights);
  const maxW = Math.max(...weights);
  const range = maxW - minW || 1;
  const sparkPoints = sparkData
    .map((_, i) => {
      const x = (i / Math.max(sparkData.length - 1, 1)) * 100;
      const y = 100 - ((weights[i] - minW) / range) * 80 - 10;
      return `${x},${y}`;
    })
    .join(" ");

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const todayEntry = entries.find((e) => e.date === today);
  const latestEntry = entries[0];
  const prevEntry = entries[1];
  const diff =
    latestEntry && prevEntry
      ? latestEntry.weight - prevEntry.weight
      : null;

  return (
    <div className="px-4 pt-6 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-0.5">Weight</h1>
        <p className="text-sm text-gray-400">{formatDate(today)}</p>
      </div>

      {/* Latest weight hero */}
      {latestEntry && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">
                Current Weight
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-gray-900">
                  {latestEntry.weight}
                </span>
                <span className="text-lg text-gray-500">{latestEntry.unit}</span>
              </div>
              {diff !== null && (
                <p className={`text-sm mt-1 font-medium ${diff < 0 ? "text-green-500" : diff > 0 ? "text-orange-500" : "text-gray-400"}`}>
                  {diff > 0 ? "+" : ""}{diff.toFixed(1)} {latestEntry.unit} from last entry
                </p>
              )}
            </div>
            {/* Sparkline */}
            {sparkData.length > 1 && (
              <div className="w-24 h-12">
                <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
                  <polyline
                    points={sparkPoints}
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Log weight card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-800">
          {todayEntry ? "Update Today's Weight" : "Log Today's Weight"}
        </h2>

        {/* Unit toggle */}
        <div className="flex bg-gray-100 rounded-xl p-1 w-fit gap-1">
          {(["lbs", "kg"] as const).map((u) => (
            <button
              key={u}
              onClick={() => setUnit(u)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                unit === u
                  ? "bg-white text-gray-800 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {u}
            </button>
          ))}
        </div>

        {/* Weight input */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="0.0"
              step="0.1"
              min="0"
              max="1000"
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-400 text-lg font-semibold pr-16"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
              {unit}
            </span>
          </div>
          <button
            onClick={handleSave}
            disabled={!weight || parseFloat(weight) <= 0}
            className={`px-5 py-3 rounded-xl font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 ${
              saved
                ? "bg-green-100 text-green-700"
                : "bg-brand-500 text-white hover:bg-brand-600"
            }`}
          >
            {saved ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                Saved
              </>
            ) : (
              "Save"
            )}
          </button>
        </div>
      </div>

      {/* History list */}
      {recentEntries.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-gray-700">Recent History</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {recentEntries.map((entry, idx) => {
              const prevE = recentEntries[idx + 1];
              const d = prevE ? entry.weight - prevE.weight : null;
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between px-4 py-3 group"
                >
                  <div>
                    <p className="text-sm text-gray-700">
                      {entry.date === today ? (
                        <span className="font-semibold text-brand-600">Today</span>
                      ) : (
                        formatDate(entry.date)
                      )}
                    </p>
                    {d !== null && (
                      <p className={`text-xs mt-0.5 ${d < 0 ? "text-green-500" : d > 0 ? "text-orange-500" : "text-gray-400"}`}>
                        {d > 0 ? "+" : ""}{d.toFixed(1)} {entry.unit}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-gray-900">
                      {entry.weight}{" "}
                      <span className="text-sm font-normal text-gray-400">{entry.unit}</span>
                    </span>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="w-7 h-7 flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {entries.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
              </svg>
          </div>
          <p className="text-gray-400 text-sm">No weight entries yet.</p>
          <p className="text-gray-300 text-xs mt-1">Log your first weight above.</p>
        </div>
      )}
    </div>
  );
}
