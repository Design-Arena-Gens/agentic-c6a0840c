"use client";

import { useAuraState } from "../../hooks/useAuraState";

const AVAILABLE_WIDGETS = [
  { key: "profile", label: "Profile Snapshot" },
  { key: "calories", label: "Calorie Tracker" },
  { key: "exercise", label: "Exercise Summary" },
  { key: "abstinence", label: "Discipline Timer" },
  { key: "skincare", label: "Skincare Ritual" }
];

export function WidgetToggle() {
  const { state, setWidgetPreferences } = useAuraState();

  const toggleWidget = (widget: string) => {
    const next = state.widgetPreferences.map((item) =>
      item.widget === widget ? { ...item, enabled: !item.enabled } : item
    );
    setWidgetPreferences(next);
  };

  return (
    <section className="glass-card p-6">
      <h2 className="widget-title gradient-text">Customize Dashboard</h2>
      <div className="mt-4 grid gap-3">
        {AVAILABLE_WIDGETS.map((widget) => {
          const pref = state.widgetPreferences.find((item) => item.widget === widget.key);
          const enabled = pref?.enabled ?? true;
          return (
            <label key={widget.key} className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm text-slate-300">
              <span>{widget.label}</span>
              <button
                onClick={() => toggleWidget(widget.key)}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${
                  enabled ? "bg-primary/70" : "bg-white/20"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                    enabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </label>
          );
        })}
      </div>
    </section>
  );
}
