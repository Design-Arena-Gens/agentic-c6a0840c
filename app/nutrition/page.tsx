"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../../components/common/app-shell";
import { useAuraState } from "../../hooks/useAuraState";
import { MealEntry } from "../../lib/types";
import { formatDate } from "../../lib/utils";

export default function NutritionPage() {
  return (
    <AppShell>
      <NutritionContent />
    </AppShell>
  );
}

function NutritionContent() {
  const { state, logMeal, updateMeal, removeMeal } = useAuraState();
  const [selectedMeal, setSelectedMeal] = useState<MealEntry | null>(state.meals[0] ?? null);
  const [pendingImage, setPendingImage] = useState<string | null>(null);

  useEffect(() => {
    if (state.meals.length === 0) {
      setSelectedMeal(null);
      return;
    }
    setSelectedMeal((prev) => {
      if (!prev) return state.meals[0] ?? null;
      const existing = state.meals.find((meal) => meal.id === prev.id);
      return existing ?? state.meals[0] ?? null;
    });
  }, [state.meals]);

  const totals = useMemo(() => {
    return state.meals.reduce(
      (aggregate, meal) => {
        aggregate.calories += meal.calories;
        aggregate.protein += meal.protein;
        aggregate.carbs += meal.carbs;
        aggregate.fats += meal.fats;
        return aggregate;
      },
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );
  }, [state.meals]);

  const handleManualSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "Untitled Meal");
    const calories = Number(form.get("calories") ?? 0);
    const protein = Number(form.get("protein") ?? 0);
    const carbs = Number(form.get("carbs") ?? 0);
    const fats = Number(form.get("fats") ?? 0);
    const notes = String(form.get("notes") ?? "");

    const meal: Omit<MealEntry, "id" | "timestamp"> = {
      title,
      calories,
      protein,
      carbs,
      fats,
      notes,
      image: pendingImage ?? undefined,
      recipe: String(form.get("recipe") ?? ""),
      source: pendingImage ? "ai" : "manual"
    };

    logMeal(meal);
    event.currentTarget.reset();
    setPendingImage(null);
  };

  const simulateAiScan = async (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const imageData = typeof reader.result === "string" ? reader.result : null;
      setPendingImage(imageData);
      const pseudoMacros = deriveNutritionFromName(file.name);
      logMeal({
        title: pseudoMacros.title,
        calories: pseudoMacros.calories,
        protein: pseudoMacros.protein,
        carbs: pseudoMacros.carbs,
        fats: pseudoMacros.fats,
        notes: "Generated via AuraVision photo scan",
        recipe: "",
        source: "ai",
        image: imageData ?? undefined
      });
      setPendingImage(null);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
      <section className="glass-card p-6">
        <header className="flex flex-col gap-2 border-b border-white/10 pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">Nutrition Intelligence</h1>
            <p className="text-sm text-slate-300">Log meals manually or leverage AI scanning for instant macros.</p>
          </div>
          <div className="flex gap-4 text-sm text-slate-300">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Calories</p>
              <p className="text-xl font-semibold text-white">{totals.calories}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Protein</p>
              <p className="text-xl font-semibold text-white">{totals.protein} g</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Carbs</p>
              <p className="text-xl font-semibold text-white">{totals.carbs} g</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Fats</p>
              <p className="text-xl font-semibold text-white">{totals.fats} g</p>
            </div>
          </div>
        </header>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form onSubmit={handleManualSubmit} className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold text-white">Manual Log</h2>
            <div className="grid gap-4">
              <input
                required
                name="title"
                placeholder="Meal name"
                className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <div className="grid gap-4 md:grid-cols-2">
                <input
                  required
                  type="number"
                  min={0}
                  name="calories"
                  placeholder="Calories"
                  className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <input
                  type="number"
                  min={0}
                  name="protein"
                  placeholder="Protein (g)"
                  className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <input
                  type="number"
                  min={0}
                  name="carbs"
                  placeholder="Carbs (g)"
                  className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <input
                  type="number"
                  min={0}
                  name="fats"
                  placeholder="Fats (g)"
                  className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <textarea
                name="notes"
                placeholder="Notes"
                className="min-h-[90px] rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <textarea
                name="recipe"
                placeholder="Recipe or ingredients"
                className="min-h-[90px] rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-primary py-3 text-sm font-semibold text-white transition hover:bg-primary/80"
            >
              Save Meal
            </button>
          </form>
          <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold text-white">AuraVision Scan</h2>
            <p className="text-sm text-slate-300">Upload a meal photo and AuraVision estimates macro details.</p>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-primary/40 bg-primary/5 py-10 text-sm text-primary transition hover:bg-primary/10">
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => simulateAiScan(event.target.files?.[0])}
              />
              Drag & drop or click to upload
            </label>
            {pendingImage && (
              <div className="rounded-2xl border border-white/10 bg-black/30 p-3 text-xs text-slate-300">
                Image ready — finalize details in manual log.
              </div>
            )}
            <p className="text-xs text-slate-500">This simulation leverages heuristics; always validate real nutritional data.</p>
          </div>
        </div>
        <MealTimeline meals={state.meals} onSelect={setSelectedMeal} onDelete={removeMeal} selectedId={selectedMeal?.id} />
      </section>
      <aside className="space-y-6">
        <MealDetail meal={selectedMeal} onChange={updateMeal} />
      </aside>
    </div>
  );
}

function MealTimeline({ meals, onSelect, onDelete, selectedId }: {
  meals: MealEntry[];
  onSelect: (meal: MealEntry) => void;
  onDelete: (id: string) => void;
  selectedId?: string;
}) {
  if (meals.length === 0) {
    return (
      <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-slate-300">
        No meals logged yet. Start by adding your first entry.
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <h2 className="text-lg font-semibold text-white">Meal Timeline</h2>
      <div className="space-y-4">
        {meals.map((meal) => (
          <article
            key={meal.id}
            className={`rounded-3xl border border-white/10 bg-white/5 p-5 transition hover:border-primary/50 ${
              selectedId === meal.id ? "border-primary/70" : ""
            }`}
            onClick={() => onSelect(meal)}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-base font-semibold text-white">{meal.title}</p>
                <p className="text-xs text-slate-400">{formatDate(meal.timestamp)}</p>
              </div>
              <div className="text-right text-sm text-slate-300">
                <p>{meal.calories} kcal</p>
                <p className="text-xs text-slate-400">{meal.protein}P / {meal.carbs}C / {meal.fats}F</p>
              </div>
            </div>
            {meal.notes && <p className="mt-3 text-sm text-slate-300">{meal.notes}</p>}
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>{meal.source === "ai" ? "AI Scan" : "Manual"}</span>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(meal.id);
                }}
                className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 transition hover:bg-white/10"
              >
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function MealDetail({ meal, onChange }: { meal: MealEntry | null; onChange: (id: string, data: Partial<MealEntry>) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(meal ?? null);

  useEffect(() => {
    setDraft(meal ?? null);
    setEditing(false);
  }, [meal]);

  if (!meal || !draft) {
    return (
      <section className="glass-card p-6 text-sm text-slate-300">
        Select a meal to see details, add recipes, or personal notes.
      </section>
    );
  }

  const handleSave = () => {
    if (!draft) return;
    onChange(draft.id, {
      notes: draft.notes,
      recipe: draft.recipe,
      title: draft.title
    });
    setEditing(false);
  };

  return (
    <section className="glass-card p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Meal Details</h2>
        <button
          onClick={() => setEditing((prev) => !prev)}
          className="rounded-full border border-white/10 px-4 py-1 text-sm text-slate-300 hover:bg-white/10"
        >
          {editing ? "Cancel" : "Edit"}
        </button>
      </div>
      {draft.image && (
        <img src={draft.image} alt={draft.title} className="mt-4 h-48 w-full rounded-2xl object-cover" />
      )}
      <div className="mt-6 space-y-4 text-sm text-slate-300">
        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-wider text-slate-400">Title</span>
          <input
            disabled={!editing}
            value={draft.title ?? ""}
            onChange={(event) => setDraft((prev) => (prev ? { ...prev, title: event.target.value } : prev))}
            className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
          />
        </label>
        <div className="grid grid-cols-4 gap-3 text-xs text-slate-400">
          <StatCard label="Calories" value={`${draft.calories}`} />
          <StatCard label="Protein" value={`${draft.protein} g`} />
          <StatCard label="Carbs" value={`${draft.carbs} g`} />
          <StatCard label="Fats" value={`${draft.fats} g`} />
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-wider text-slate-400">Notes</span>
          <textarea
            disabled={!editing}
            value={draft.notes ?? ""}
            onChange={(event) => setDraft((prev) => (prev ? { ...prev, notes: event.target.value } : prev))}
            className="min-h-[120px] rounded-xl border border-white/10 bg-transparent px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-wider text-slate-400">Recipe / Ingredients</span>
          <textarea
            disabled={!editing}
            value={draft.recipe ?? ""}
            onChange={(event) => setDraft((prev) => (prev ? { ...prev, recipe: event.target.value } : prev))}
            className="min-h-[120px] rounded-xl border border-white/10 bg-transparent px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
          />
        </label>
      </div>
      {editing && (
        <button
          onClick={handleSave}
          className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-semibold text-white"
        >
          Save Changes
        </button>
      )}
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/5 p-4">
      <p className="text-xs uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function deriveNutritionFromName(name: string) {
  const normalized = name.toLowerCase();
  const templates = [
    {
      matcher: /salad/,
      title: "Vibrant Salad Bowl",
      calories: 320,
      protein: 14,
      carbs: 28,
      fats: 16
    },
    {
      matcher: /smoothie|shake/,
      title: "Protein Smoothie",
      calories: 410,
      protein: 38,
      carbs: 45,
      fats: 8
    },
    {
      matcher: /pasta/,
      title: "Herbed Pasta Plate",
      calories: 560,
      protein: 24,
      carbs: 72,
      fats: 18
    },
    {
      matcher: /rice|bowl/,
      title: "Balanced Nourish Bowl",
      calories: 510,
      protein: 30,
      carbs: 60,
      fats: 15
    }
  ];

  const matched = templates.find((entry) => entry.matcher.test(normalized));
  if (matched) return matched;

  return {
    title: "AuraVision Meal",
    calories: 450,
    protein: 28,
    carbs: 50,
    fats: 14
  };
}
