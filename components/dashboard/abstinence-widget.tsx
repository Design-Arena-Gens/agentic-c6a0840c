"use client";

import { useEffect, useState } from "react";
import { useAuraState } from "../../hooks/useAuraState";
import { daysBetween, timeSince } from "../../lib/utils";

export function AbstinenceWidget() {
  const { state } = useAuraState();
  const [now, setNow] = useState(new Date().toISOString());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date().toISOString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const start = state.profile?.abstinenceStart ?? new Date().toISOString();
  const streakDays = daysBetween(start);
  const since = timeSince(start);

  return (
    <section className="glass-card p-6">
      <header className="mb-4 flex items-center justify-between">
        <h2 className="widget-title gradient-text">Discipline Timer</h2>
        <span className="text-xs text-slate-400">Live</span>
      </header>
      <div className="flex items-baseline gap-4">
        <p className="text-5xl font-bold text-primary">{streakDays}</p>
        <div>
          <p className="text-sm uppercase tracking-wider text-slate-400">Days Strong</p>
          <p className="text-sm text-slate-300">Momentum since {new Date(start).toLocaleDateString()}</p>
          <p className="text-xs text-slate-500">Current streak: {since}</p>
        </div>
      </div>
    </section>
  );
}
