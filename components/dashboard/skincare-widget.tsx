"use client";

import dayjs from "dayjs";
import { useMemo } from "react";
import { useAuraState } from "../../hooks/useAuraState";

export function SkincareWidget() {
  const { state } = useAuraState();
  const reminderHour = state.profile?.skincareReminderHour ?? 21;

  const nextReminder = useMemo(() => {
    const endOfDayReminder = dayjs().hour(reminderHour).minute(0).second(0);
    if (dayjs().isAfter(endOfDayReminder)) {
      return endOfDayReminder.add(1, "day");
    }
    return endOfDayReminder;
  }, [reminderHour]);

  return (
    <section className="glass-card p-6">
      <h2 className="widget-title gradient-text">Skincare Ritual</h2>
      <p className="mt-3 text-sm text-slate-300">
        Next reminder at {nextReminder.format("h:mm A")} on {nextReminder.format("MMM D")}.
      </p>
      <div className="mt-4 grid gap-3 text-sm text-slate-400">
        <label className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
          <input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-transparent" />
          Cleanse &amp; exfoliate
        </label>
        <label className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
          <input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-transparent" />
          Hydrating serum + moisturizer
        </label>
        <label className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
          <input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-transparent" />
          Journaling &amp; reflection
        </label>
      </div>
    </section>
  );
}
