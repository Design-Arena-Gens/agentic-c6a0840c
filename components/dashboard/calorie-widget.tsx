"use client";

import dayjs from "dayjs";
import { useMemo } from "react";
import { useAuraState } from "../../hooks/useAuraState";

export function CalorieWidget() {
  const { state } = useAuraState();
  const profile = state.profile;

  const todayCalories = useMemo(() => {
    const today = dayjs().startOf("day");
    return state.meals
      .filter((meal) => dayjs(meal.timestamp).isAfter(today))
      .reduce((total, meal) => total + meal.calories, 0);
  }, [state.meals]);

  const target = profile?.calorieTarget ?? 2200;
  const progress = Math.min(100, Math.round((todayCalories / target) * 100));
  const remaining = Math.max(0, target - todayCalories);

  return (
    <section className="glass-card p-6">
      <header className="mb-4 flex items-center justify-between">
        <h2 className="widget-title gradient-text">Calorie Tracker</h2>
        <span className="text-xs text-slate-400">Goal {target} kcal</span>
      </header>
      <div className="space-y-4">
        <div className="relative h-3 w-full rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-sm text-slate-300">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Consumed</p>
            <p className="text-lg font-semibold text-white">{todayCalories} kcal</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Remaining</p>
            <p className="text-lg font-semibold text-white">{remaining} kcal</p>
          </div>
        </div>
      </div>
    </section>
  );
}
