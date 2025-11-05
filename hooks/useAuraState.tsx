"use client";

import { createContext, ReactNode, useContext, useMemo } from "react";
import {
  AuraProfile,
  AuraState,
  ChecklistItem,
  ExerciseSession,
  MealEntry,
  WidgetPreference
} from "../lib/types";
import { useLocalStorage } from "./useLocalStorage";
import { nanoid } from "../lib/utils";

const DEFAULT_WIDGETS: WidgetPreference[] = [
  { widget: "profile", enabled: true },
  { widget: "calories", enabled: true },
  { widget: "exercise", enabled: true },
  { widget: "abstinence", enabled: true },
  { widget: "skincare", enabled: true }
];

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: "home-stretch", label: "Morning mobility routine", completed: false, category: "home" },
  { id: "gym-lift", label: "Compound lift focus", completed: false, category: "gym" },
  { id: "cardio-20", label: "20-minute endurance session", completed: false, category: "cardio" },
  { id: "mindfulness-breath", label: "10-minute breathwork", completed: false, category: "mindfulness" }
];

const INITIAL_STATE: AuraState = {
  meals: [],
  exerciseSessions: [],
  checklist: DEFAULT_CHECKLIST,
  widgetPreferences: DEFAULT_WIDGETS
};

interface AuraContextValue {
  state: AuraState;
  hydrated: boolean;
  setProfile: (profile: AuraProfile) => void;
  logMeal: (meal: Omit<MealEntry, "id" | "timestamp"> & { timestamp?: string }) => void;
  updateMeal: (id: string, partial: Partial<MealEntry>) => void;
  removeMeal: (id: string) => void;
  addExerciseSession: (session: Omit<ExerciseSession, "id">) => void;
  toggleChecklistItem: (id: string) => void;
  resetChecklist: () => void;
  setWidgetPreferences: (widgets: WidgetPreference[]) => void;
}

const AuraStateContext = createContext<AuraContextValue | undefined>(undefined);

export function AuraStateProvider({ children }: { children: ReactNode }) {
  const [state, setState, hydrated] = useLocalStorage<AuraState>("aurahealth-state", INITIAL_STATE);

  const value = useMemo<AuraContextValue>(() => ({
    state,
    hydrated,
    setProfile: (profile) => setState((prev) => ({ ...prev, profile })),
    logMeal: (meal) =>
      setState((prev) => ({
        ...prev,
        meals: [
          {
            id: nanoid(),
            timestamp: meal.timestamp ?? new Date().toISOString(),
            ...meal
          },
          ...prev.meals
        ]
      })),
    updateMeal: (id, partial) =>
      setState((prev) => ({
        ...prev,
        meals: prev.meals.map((meal) => (meal.id === id ? { ...meal, ...partial } : meal))
      })),
    removeMeal: (id) =>
      setState((prev) => ({
        ...prev,
        meals: prev.meals.filter((meal) => meal.id !== id)
      })),
    addExerciseSession: (session) =>
      setState((prev) => ({
        ...prev,
        exerciseSessions: [...prev.exerciseSessions, { ...session, id: nanoid() }]
      })),
    toggleChecklistItem: (id) =>
      setState((prev) => ({
        ...prev,
        checklist: prev.checklist.map((item) =>
          item.id === id ? { ...item, completed: !item.completed } : item
        )
      })),
    resetChecklist: () =>
      setState((prev) => ({
        ...prev,
        checklist: prev.checklist.map((item) => ({ ...item, completed: false }))
      })),
    setWidgetPreferences: (widgets) =>
      setState((prev) => ({ ...prev, widgetPreferences: widgets }))
  }), [state, hydrated, setState]);

  return <AuraStateContext.Provider value={value}>{children}</AuraStateContext.Provider>;
}

export function useAuraState() {
  const context = useContext(AuraStateContext);
  if (!context) {
    throw new Error("useAuraState must be used within AuraStateProvider");
  }
  return context;
}
