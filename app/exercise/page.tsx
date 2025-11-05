"use client";

import { Dispatch, SetStateAction, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { AppShell } from "../../components/common/app-shell";
import { useAuraState } from "../../hooks/useAuraState";
import { ChecklistItem, ExerciseCategoryKey, ExerciseItem, ExerciseSession } from "../../lib/types";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { nanoid } from "../../lib/utils";

const CATEGORY_DETAILS: Record<ExerciseCategoryKey, { title: string; description: string; accent: string }> = {
  home: {
    title: "Home Workout",
    description: "Custom bodyweight routines with timers and progress tracking.",
    accent: "from-primary to-accent"
  },
  gym: {
    title: "Gym Training",
    description: "Track strength sessions and progressive overload.",
    accent: "from-pink-500 to-purple-500"
  },
  cardio: {
    title: "Cardio",
    description: "Log endurance, HIIT, and active recovery days.",
    accent: "from-emerald-400 to-cyan-400"
  },
  mindfulness: {
    title: "Mindfulness",
    description: "Capture breathwork, meditation, and recovery rituals.",
    accent: "from-amber-400 to-rose-400"
  }
};

interface HomeExercise extends ExerciseItem {
  intensity: "easy" | "moderate" | "intense";
}

type TimerState = { seconds: number; running: boolean };

export default function ExercisePage() {
  return (
    <AppShell>
      <ExerciseContent />
    </AppShell>
  );
}

function ExerciseContent() {
  const { state, addExerciseSession, toggleChecklistItem, resetChecklist } = useAuraState();
  const [activeCategory, setActiveCategory] = useState<ExerciseCategoryKey>("home");
  const [homeLibrary, setHomeLibrary] = useLocalStorage<HomeExercise[]>("aurahealth-home-library", []);
  const [selectedExercises, setSelectedExercises] = useState<HomeExercise[]>([]);
  const [timer, setTimer] = useState<TimerState>({ seconds: 0, running: false });

  const today = dayjs().startOf("day");
  const weekStart = dayjs().startOf("week");
  const monthStart = dayjs().startOf("month");

  const summaries = useMemo(() => {
    const base = {
      daily: { home: 0, gym: 0, cardio: 0, mindfulness: 0 },
      weekly: { home: 0, gym: 0, cardio: 0, mindfulness: 0 },
      monthly: { home: 0, gym: 0, cardio: 0, mindfulness: 0 }
    } as Record<"daily" | "weekly" | "monthly", Record<ExerciseCategoryKey, number>>;

    state.exerciseSessions.forEach((session) => {
      const date = dayjs(session.date);
      if (date.isAfter(today)) {
        base.daily[session.category] += 1;
      }
      if (date.isAfter(weekStart)) {
        base.weekly[session.category] += 1;
      }
      if (date.isAfter(monthStart)) {
        base.monthly[session.category] += 1;
      }
    });

    return base;
  }, [state.exerciseSessions, today, weekStart, monthStart]);

  const handleAddLibraryExercise = (form: FormData) => {
    const minutes = Number(form.get("duration") ?? 0);
    const durationSeconds = (Number.isFinite(minutes) && minutes > 0 ? minutes : 5) * 60;
    const entry: HomeExercise = {
      id: nanoid(),
      name: String(form.get("name")),
      description: String(form.get("description") ?? ""),
      mediaUrl: String(form.get("media") ?? ""),
      intensity: (form.get("intensity") as HomeExercise["intensity"]) ?? "moderate",
      durationSeconds
    };
    setHomeLibrary([...homeLibrary, entry]);
  };

  const handleStartRoutine = () => {
    if (selectedExercises.length === 0) return;
    const totalSeconds = selectedExercises.reduce((acc, exercise) => acc + (exercise.durationSeconds ?? 0), 0);
    setTimer({ seconds: totalSeconds, running: true });
    const session = {
      category: "home" as ExerciseCategoryKey,
      date: new Date().toISOString(),
      exercises: selectedExercises,
      durationMinutes: Math.round(totalSeconds / 60),
      completed: true
    };
    addExerciseSession(session);
  };

  const handleLogGenericSession = (category: ExerciseCategoryKey, minutes: number, focus: string) => {
    const safeMinutes = Math.max(5, minutes);
    const label = focus || `${CATEGORY_DETAILS[category].title} Session`;
    addExerciseSession({
      category,
      date: new Date().toISOString(),
      exercises: [
        {
          id: nanoid(),
          name: label,
          description: focus
        }
      ],
      durationMinutes: safeMinutes,
      completed: true
    });
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Exercise Hub</h1>
          <p className="text-sm text-slate-300">
            Monitor streaks, plan workouts, and keep discipline across every category.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-sm text-slate-300">
          <Stat label="Daily" value={Object.values(summaries.daily).reduce((acc, value) => acc + value, 0)} />
          <Stat label="Weekly" value={Object.values(summaries.weekly).reduce((acc, value) => acc + value, 0)} />
          <Stat label="Monthly" value={Object.values(summaries.monthly).reduce((acc, value) => acc + value, 0)} />
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <nav className="flex flex-wrap gap-3">
            {(
              ["home", "gym", "cardio", "mindfulness"] as ExerciseCategoryKey[]
            ).map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-full border border-white/10 px-4 py-2 text-sm transition ${
                  activeCategory === category ? "bg-primary text-white" : "text-slate-300 hover:bg-white/10"
                }`}
              >
                {CATEGORY_DETAILS[category].title}
              </button>
            ))}
          </nav>

          {activeCategory === "home" && (
            <HomeWorkoutSection
              library={homeLibrary}
              onSubmit={handleAddLibraryExercise}
              selected={selectedExercises}
              onSelectionChange={setSelectedExercises}
              timer={timer}
              setTimer={setTimer}
              onStartRoutine={handleStartRoutine}
            />
          )}

          {activeCategory !== "home" && (
            <GenericCategorySection
              category={activeCategory}
              description={CATEGORY_DETAILS[activeCategory].description}
              sessions={state.exerciseSessions.filter((session) => session.category === activeCategory)}
              onLogSession={handleLogGenericSession}
            />
          )}
        </div>

        <aside className="space-y-6">
          <ChecklistPanel items={state.checklist} onToggle={toggleChecklistItem} onReset={resetChecklist} />
          <CategoryMetrics summaries={summaries} />
        </aside>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/5 p-4 text-center">
      <p className="text-xs uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
    </div>
  );
}

function HomeWorkoutSection({
  library,
  onSubmit,
  selected,
  onSelectionChange,
  timer,
  setTimer,
  onStartRoutine
}: {
  library: HomeExercise[];
  onSubmit: (form: FormData) => void;
  selected: HomeExercise[];
  onSelectionChange: (items: HomeExercise[]) => void;
  timer: TimerState;
  setTimer: Dispatch<SetStateAction<TimerState>>;
  onStartRoutine: () => void;
}) {
  const [formExpanded, setFormExpanded] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSubmit(form);
    event.currentTarget.reset();
    setFormExpanded(false);
  };

  const toggleSelection = (exercise: HomeExercise) => {
    if (selected.some((item) => item.id === exercise.id)) {
      onSelectionChange(selected.filter((item) => item.id !== exercise.id));
    } else {
      onSelectionChange([...selected, exercise]);
    }
  };

  useEffect(() => {
    if (!timer.running) return;
    if (timer.seconds <= 0) {
      setTimer({ seconds: 0, running: false });
      return;
    }
    const id = window.setTimeout(() => {
      setTimer((prev) => ({ ...prev, seconds: Math.max(0, prev.seconds - 1) }));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [timer.running, timer.seconds, setTimer]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Home Exercise Library</h2>
          <button
            onClick={() => setFormExpanded((prev) => !prev)}
            className="rounded-full border border-white/10 px-4 py-1 text-sm text-slate-300 transition hover:bg-white/10"
          >
            {formExpanded ? "Close" : "Add Exercise"}
          </button>
        </div>
        {formExpanded && (
          <form onSubmit={handleSubmit} className="mt-4 grid gap-4 md:grid-cols-2">
            <input
              name="name"
              required
              placeholder="Exercise name"
              className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white"
            />
            <select
              name="intensity"
              className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white"
            >
              <option value="easy">Easy</option>
              <option value="moderate">Moderate</option>
              <option value="intense">Intense</option>
            </select>
            <input
              name="media"
              placeholder="Media URL (optional)"
              className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white"
            />
            <input
              name="duration"
              type="number"
              min={1}
              placeholder="Duration (minutes)"
              className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white"
            />
            <textarea
              name="description"
              placeholder="Description"
              className="md:col-span-2 min-h-[90px] rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white"
            />
            <button
              type="submit"
              className="md:col-span-2 rounded-full bg-primary py-3 text-sm font-semibold text-white"
            >
              Save Exercise
            </button>
          </form>
        )}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {library.length === 0 && (
            <p className="text-sm text-slate-300">
              No exercises yet. Add your staple moves to craft routines quickly.
            </p>
          )}
          {library.map((exercise) => (
            <article
              key={exercise.id}
              className={`rounded-2xl border border-white/10 bg-[#111427] p-4 transition hover:border-primary/60 ${
                selected.some((item) => item.id === exercise.id) ? "border-primary/70" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-base font-semibold text-white">{exercise.name}</p>
                  <p className="text-xs uppercase tracking-wider text-slate-400">{exercise.intensity}</p>
                </div>
                <button
                  onClick={() => toggleSelection(exercise)}
                  className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 hover:bg-white/10"
                >
                  {selected.some((item) => item.id === exercise.id) ? "Remove" : "Add"}
                </button>
              </div>
              {exercise.description && <p className="mt-3 text-sm text-slate-300">{exercise.description}</p>}
              {exercise.mediaUrl && (
                <a
                  href={exercise.mediaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-xs text-primary hover:underline"
                >
                  View media
                </a>
              )}
              <p className="mt-3 text-xs text-slate-400">Duration: {(exercise.durationSeconds ?? 0) / 60} min</p>
            </article>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-semibold text-white">Workout Builder</h2>
        <p className="mt-2 text-sm text-slate-300">Selected exercises: {selected.length}</p>
        <div className="mt-4 grid gap-3">
          {selected.map((exercise) => (
            <div key={exercise.id} className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm text-slate-300">
              <span>{exercise.name}</span>
              <span>{(exercise.durationSeconds ?? 0) / 60} min</span>
            </div>
          ))}
          {selected.length === 0 && (
            <p className="text-sm text-slate-400">Add exercises from your library to craft the session.</p>
          )}
        </div>
        <button
          onClick={onStartRoutine}
          className="mt-4 w-full rounded-full bg-primary py-3 text-sm font-semibold text-white transition hover:bg-primary/80"
        >
          Launch Timer
        </button>
        <TimerDisplay timer={timer} setTimer={setTimer} />
      </div>
    </div>
  );
}

function TimerDisplay({
  timer,
  setTimer
}: {
  timer: TimerState;
  setTimer: Dispatch<SetStateAction<TimerState>>;
}) {
  const minutes = Math.floor(timer.seconds / 60);
  const seconds = timer.seconds % 60;

  return (
    <div className="mt-6 rounded-2xl border border-white/10 bg-[#111427] p-4 text-center">
      <p className="text-xs uppercase tracking-wider text-slate-400">Routine Timer</p>
      <p className="mt-2 text-3xl font-semibold text-white">
        {minutes.toString().padStart(2, "0")}:{seconds.toString().padStart(2, "0")}
      </p>
      <div className="mt-4 flex justify-center gap-3 text-xs">
        <button
          onClick={() => setTimer((prev) => ({ ...prev, running: !prev.running }))}
          className="rounded-full border border-white/10 px-4 py-2 text-slate-300 hover:bg-white/10"
        >
          {timer.running ? "Pause" : "Start"}
        </button>
        <button
          onClick={() => setTimer({ seconds: 0, running: false })}
          className="rounded-full border border-white/10 px-4 py-2 text-slate-300 hover:bg-white/10"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

function GenericCategorySection({
  category,
  description,
  sessions,
  onLogSession
}: {
  category: ExerciseCategoryKey;
  description: string;
  sessions: ExerciseSession[];
  onLogSession: (category: ExerciseCategoryKey, minutes: number, focus: string) => void;
}) {
  const [logging, setLogging] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const rawMinutes = Number(form.get("duration") ?? 20);
    const minutes = Number.isFinite(rawMinutes) && rawMinutes > 0 ? rawMinutes : 20;
    const focus = String(form.get("focus") ?? "");
    onLogSession(category, minutes, focus);
    event.currentTarget.reset();
    setLogging(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-semibold text-white">{CATEGORY_DETAILS[category].title}</h2>
        <p className="mt-2 text-sm text-slate-300">{description}</p>
        <button
          onClick={() => setLogging((prev) => !prev)}
          className="mt-4 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/10"
        >
          {logging ? "Cancel" : "Quick Log"}
        </button>
        {logging && (
          <form onSubmit={handleSubmit} className="mt-4 grid gap-4 md:grid-cols-3">
            <input
              name="focus"
              placeholder="Focus (e.g. Push strength)"
              className="md:col-span-2 rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white"
            />
            <input
              type="number"
              min={5}
              name="duration"
              placeholder="Minutes"
              className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white"
            />
            <button
              type="submit"
              className="md:col-span-3 rounded-full bg-primary py-3 text-sm font-semibold text-white"
            >
              Log Session
            </button>
          </form>
        )}
        <div className="mt-4 space-y-4">
          {sessions.length === 0 && (
            <p className="text-sm text-slate-400">No sessions logged yet. Capture your next training to build trends.</p>
          )}
          {sessions.map((session) => (
            <article key={session.id} className="rounded-2xl border border-white/10 bg-[#111427] p-4 text-sm text-slate-300">
              <div className="flex items-center justify-between">
                <p className="text-base font-semibold text-white">{dayjs(session.date).format("MMM D, YYYY")}</p>
                <span className="rounded-full bg-primary/20 px-3 py-1 text-xs text-primary">
                  {session.durationMinutes} min
                </span>
              </div>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-400">
                {session.exercises.map((exercise) => (
                  <li key={exercise.id}>{exercise.name}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChecklistPanel({
  items,
  onToggle,
  onReset
}: {
  items: ChecklistItem[];
  onToggle: (id: string) => void;
  onReset: () => void;
}) {
  return (
    <section className="glass-card p-6">
      <div className="flex items-baseline justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Daily Checklist</h2>
          <p className="text-xs uppercase tracking-wider text-slate-400">Tap to complete</p>
        </div>
        <button
          onClick={onReset}
          className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 hover:bg-white/10"
        >
          Reset
        </button>
      </div>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <label
            key={item.id}
            className={`flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 px-4 py-3 text-sm transition ${
              item.completed ? "bg-primary/20 text-white" : "bg-white/5 text-slate-300"
            }`}
          >
            <span>{item.label}</span>
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => onToggle(item.id)}
              className="h-4 w-4 rounded border-white/20 bg-transparent"
            />
          </label>
        ))}
      </div>
    </section>
  );
}

function CategoryMetrics({
  summaries
}: {
  summaries: Record<"daily" | "weekly" | "monthly", Record<ExerciseCategoryKey, number>>;
}) {
  return (
    <section className="glass-card p-6">
      <h2 className="text-lg font-semibold text-white">Category Metrics</h2>
      <div className="mt-4 space-y-4 text-sm text-slate-300">
        {(["home", "gym", "cardio", "mindfulness"] as ExerciseCategoryKey[]).map((category) => (
          <div key={category} className="rounded-2xl bg-white/5 p-4">
            <p className="text-base font-semibold text-white">{CATEGORY_DETAILS[category].title}</p>
            <div className="mt-3 grid grid-cols-3 gap-3 text-center text-xs text-slate-400">
              <Metric label="Daily" value={summaries.daily[category]} />
              <Metric label="Weekly" value={summaries.weekly[category]} />
              <Metric label="Monthly" value={summaries.monthly[category]} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="font-semibold text-white">{value}</p>
      <p>{label}</p>
    </div>
  );
}
