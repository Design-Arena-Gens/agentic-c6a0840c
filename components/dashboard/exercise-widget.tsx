"use client";

import dayjs from "dayjs";
import { useMemo } from "react";
import { useAuraState } from "../../hooks/useAuraState";
import { ExerciseCategoryKey } from "../../lib/types";

const CATEGORY_LABELS: Record<ExerciseCategoryKey, string> = {
  home: "Home Workout",
  gym: "Gym Training",
  cardio: "Cardio & Endurance",
  mindfulness: "Mindfulness"
};

export function ExerciseWidget() {
  const { state } = useAuraState();

  const stats = useMemo(() => {
    const base: Record<ExerciseCategoryKey, { week: number; month: number }> = {
      home: { week: 0, month: 0 },
      gym: { week: 0, month: 0 },
      cardio: { week: 0, month: 0 },
      mindfulness: { week: 0, month: 0 }
    };

    const weekStart = dayjs().startOf("week");
    const monthStart = dayjs().startOf("month");

    state.exerciseSessions.forEach((session) => {
      const date = dayjs(session.date);
      if (date.isAfter(weekStart)) {
        base[session.category].week += 1;
      }
      if (date.isAfter(monthStart)) {
        base[session.category].month += 1;
      }
    });

    return base;
  }, [state.exerciseSessions]);

  return (
    <section className="glass-card p-6">
      <h2 className="widget-title gradient-text">Exercise Summary</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {(Object.keys(stats) as ExerciseCategoryKey[]).map((key) => (
          <div key={key} className="rounded-2xl bg-white/5 p-4 text-sm text-slate-300">
            <div className="flex items-center justify-between">
              <p className="text-base font-semibold text-white">{CATEGORY_LABELS[key]}</p>
              <span className="rounded-full bg-primary/20 px-3 py-1 text-xs text-primary">Week {stats[key].week}</span>
            </div>
            <p className="mt-3 text-xs uppercase tracking-wider text-slate-400">This month</p>
            <p className="text-2xl font-semibold text-white">{stats[key].month}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
