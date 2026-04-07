"use client";

import { useState, useEffect } from "react";
import { DailyGoals, UserProfile } from "@/lib/types";
import { getProfile, saveProfile } from "@/lib/storage";

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    goals: { calories: 2000, protein: 150, carbs: 200, fat: 65 },
  });
  const [saved, setSaved] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setProfile(getProfile());
  }, []);

  function updateGoal(key: keyof DailyGoals, value: string) {
    const num = parseInt(value, 10);
    if (!isNaN(num) && num >= 0) {
      setProfile((p) => ({ ...p, goals: { ...p.goals, [key]: num } }));
    } else if (value === "") {
      setProfile((p) => ({ ...p, goals: { ...p.goals, [key]: 0 } }));
    }
  }

  function handleSave() {
    saveProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const goalFields: { key: keyof DailyGoals; label: string; unit: string; hint: string }[] = [
    { key: "calories", label: "Daily Calories", unit: "kcal", hint: "Typical: 1500–2500" },
    { key: "protein", label: "Protein", unit: "g", hint: "Typical: 0.7–1g per lb of body weight" },
    { key: "carbs", label: "Carbohydrates", unit: "g", hint: "Typical: 45–65% of calories" },
    { key: "fat", label: "Fat", unit: "g", hint: "Typical: 20–35% of calories" },
  ];

  return (
    <div className="px-4 pt-6 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-0.5">Settings</h1>
        <p className="text-sm text-gray-400">Customize your goals</p>
      </div>

      {/* Name */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-3">
        <h2 className="text-sm font-semibold text-gray-700">Profile</h2>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5">Your Name</label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
            placeholder="Enter your name (optional)"
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-400"
          />
        </div>
      </div>

      {/* Daily goals */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-4">
        <h2 className="text-sm font-semibold text-gray-700">Daily Goals</h2>
        {goalFields.map(({ key, label, unit, hint }) => (
          <div key={key}>
            <div className="flex justify-between items-baseline mb-1.5">
              <label className="text-xs font-medium text-gray-500">{label}</label>
              <span className="text-xs text-gray-300">{hint}</span>
            </div>
            <div className="relative">
              <input
                type="number"
                value={profile.goals[key] || ""}
                onChange={(e) => updateGoal(key, e.target.value)}
                min="0"
                max="99999"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-400 pr-14"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">
                {unit}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Save button */}
      <button
        onClick={handleSave}
        className={`w-full py-3 rounded-xl font-medium text-sm transition-all ${
          saved
            ? "bg-green-100 text-green-700"
            : "bg-brand-500 text-white hover:bg-brand-600"
        }`}
      >
        {saved ? "✓ Saved!" : "Save Settings"}
      </button>

      {/* About */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-2">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">About</h2>
        <p className="text-xs text-gray-400 leading-relaxed">
          Food Journal uses AI to automatically calculate calories and macros from your food descriptions. Just type what you ate — no searching required.
        </p>
        <p className="text-xs text-gray-400 leading-relaxed">
          Powered by Claude (claude-opus-4-6). All data is stored locally on your device.
        </p>
        <div className="flex items-center gap-2 pt-2">
          <div className="w-2 h-2 bg-brand-400 rounded-full" />
          <span className="text-xs text-gray-400">AI-powered food recognition</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-400 rounded-full" />
          <span className="text-xs text-gray-400">Calorie & macro tracking</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-purple-400 rounded-full" />
          <span className="text-xs text-gray-400">Weight history</span>
        </div>
      </div>

      {/* Data notice */}
      <p className="text-xs text-gray-300 text-center px-4 pb-4">
        Food data is stored in your browser&apos;s local storage. Clearing your browser data will remove all entries.
      </p>
    </div>
  );
}
