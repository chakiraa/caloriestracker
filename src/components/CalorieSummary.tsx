"use client";

import { DailyGoals } from "@/lib/types";
import { DailyTotals, pct, formatNum } from "@/lib/utils";

interface Props {
  totals: DailyTotals;
  goals: DailyGoals;
}

interface MacroProps {
  label: string;
  value: number;
  goal: number;
  color: string;
}

function MacroStat({ label, value, goal, color }: MacroProps) {
  const progress = pct(value, goal);
  return (
    <div className="flex-1 min-w-0">
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-xs text-gray-500 font-medium">{label}</span>
        <span className="text-xs text-gray-400">{goal}g</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-1 text-sm font-semibold text-gray-800">{value}g</p>
    </div>
  );
}

export default function CalorieSummary({ totals, goals }: Props) {
  const calPct = pct(totals.calories, goals.calories);
  const remaining = Math.max(0, goals.calories - totals.calories);
  const over = totals.calories > goals.calories;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
      {/* Calorie ring / number */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-4xl font-bold text-gray-900 tracking-tight">
            {formatNum(totals.calories)}
          </p>
          <p className="text-sm text-gray-500 mt-0.5">
            {over ? (
              <span className="text-orange-500 font-medium">
                {formatNum(totals.calories - goals.calories)} over goal
              </span>
            ) : (
              <>
                <span className="font-medium text-brand-600">
                  {formatNum(remaining)}
                </span>{" "}
                remaining
              </>
            )}
          </p>
        </div>
        <div className="relative w-16 h-16">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18" cy="18" r="15.9"
              fill="none"
              stroke="#f3f4f6"
              strokeWidth="3"
            />
            <circle
              cx="18" cy="18" r="15.9"
              fill="none"
              stroke={over ? "#f97316" : "#22c55e"}
              strokeWidth="3"
              strokeDasharray={`${calPct} 100`}
              strokeLinecap="round"
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-bold text-gray-700">{calPct}%</span>
          </div>
        </div>
      </div>

      {/* Calorie progress bar */}
      <div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              over ? "bg-orange-400" : "bg-brand-400"
            }`}
            style={{ width: `${calPct}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-xs text-gray-400">0</span>
          <span className="text-xs text-gray-400">{formatNum(goals.calories)} goal</span>
        </div>
      </div>

      {/* Macros */}
      <div className="flex gap-4 pt-1">
        <MacroStat
          label="Protein"
          value={totals.protein}
          goal={goals.protein}
          color="bg-blue-400"
        />
        <MacroStat
          label="Carbs"
          value={totals.carbs}
          goal={goals.carbs}
          color="bg-amber-400"
        />
        <MacroStat
          label="Fat"
          value={totals.fat}
          goal={goals.fat}
          color="bg-rose-400"
        />
      </div>
    </div>
  );
}
