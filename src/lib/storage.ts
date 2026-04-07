"use client";

import { FoodItem, WeightEntry, UserProfile, DEFAULT_GOALS } from "./types";

const KEYS = {
  FOOD: "fj_food_items",
  WEIGHT: "fj_weight_entries",
  PROFILE: "fj_user_profile",
};

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

// ── Food items ──────────────────────────────────────────────────────────────

export function getFoodItems(): FoodItem[] {
  return load<FoodItem[]>(KEYS.FOOD, []);
}

export function getFoodItemsByDate(date: string): FoodItem[] {
  return getFoodItems().filter((item) => item.date === date);
}

export function addFoodItem(item: FoodItem): void {
  const items = getFoodItems();
  items.push(item);
  save(KEYS.FOOD, items);
}

export function deleteFoodItem(id: string): void {
  const items = getFoodItems().filter((item) => item.id !== id);
  save(KEYS.FOOD, items);
}

export function updateFoodItem(updated: FoodItem): void {
  const items = getFoodItems().map((item) =>
    item.id === updated.id ? updated : item
  );
  save(KEYS.FOOD, items);
}

// ── Weight entries ───────────────────────────────────────────────────────────

export function getWeightEntries(): WeightEntry[] {
  return load<WeightEntry[]>(KEYS.WEIGHT, []);
}

export function addWeightEntry(entry: WeightEntry): void {
  const entries = getWeightEntries();
  // Replace same-day entry if exists
  const idx = entries.findIndex((e) => e.date === entry.date);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }
  entries.sort((a, b) => a.date.localeCompare(b.date));
  save(KEYS.WEIGHT, entries);
}

export function deleteWeightEntry(id: string): void {
  const entries = getWeightEntries().filter((e) => e.id !== id);
  save(KEYS.WEIGHT, entries);
}

// ── User profile ─────────────────────────────────────────────────────────────

export function getProfile(): UserProfile {
  return load<UserProfile>(KEYS.PROFILE, {
    name: "",
    goals: DEFAULT_GOALS,
  });
}

export function saveProfile(profile: UserProfile): void {
  save(KEYS.PROFILE, profile);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function getDatesWithLogs(): string[] {
  const items = getFoodItems();
  const dates = Array.from(new Set(items.map((i) => i.date)));
  return dates.sort((a, b) => b.localeCompare(a));
}
