"use client";

import { Dialog } from "@headlessui/react";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { AuraProfile } from "../../lib/types";
import { useAuraState } from "../../hooks/useAuraState";

const INITIAL_PROFILE: AuraProfile = {
  name: "",
  age: 24,
  gender: "other",
  weightKg: 70,
  heightCm: 175,
  goals: "",
  calorieTarget: 2200,
  abstinenceStart: new Date().toISOString(),
  skincareReminderHour: 22
};

export function OnboardingModal() {
  const { state, setProfile, hydrated } = useAuraState();
  const [profile, setLocalProfile] = useState<AuraProfile>(INITIAL_PROFILE);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (state.profile) {
      setLocalProfile(state.profile);
    }
  }, [state.profile]);

  const handleSubmit = () => {
    setProfile(profile);
  };

  const updateField = <K extends keyof AuraProfile>(key: K, value: AuraProfile[K]) => {
    setLocalProfile((prev) => ({ ...prev, [key]: value }));
  };

  const steps = [
    {
      title: "Welcome",
      description: "Let's personalize your AuraHealth experience.",
      content: (
        <p className="text-slate-300">
          AuraHealth aligns your physical, nutritional, and mental routines. A few quick questions will
          tailor insights just for you.
        </p>
      )
    },
    {
      title: "Personal Basics",
      description: "Tell us a bit about yourself.",
      content: (
        <div className="space-y-4">
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Name
            <input
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary"
              value={profile.name}
              onChange={(event) => updateField("name", event.target.value)}
            />
          </label>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Age
              <input
                type="number"
                min={15}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary"
                value={profile.age}
                onChange={(event) => updateField("age", Number(event.target.value))}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Weight (kg)
              <input
                type="number"
                min={30}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary"
                value={profile.weightKg}
                onChange={(event) => updateField("weightKg", Number(event.target.value))}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Height (cm)
              <input
                type="number"
                min={120}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary"
                value={profile.heightCm}
                onChange={(event) => updateField("heightCm", Number(event.target.value))}
              />
            </label>
          </div>
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Gender identity
            <select
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary"
              value={profile.gender}
              onChange={(event) => updateField("gender", event.target.value as AuraProfile["gender"])}
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="nonbinary">Non-binary</option>
              <option value="other">Prefer not to say</option>
            </select>
          </label>
        </div>
      )
    },
    {
      title: "Goals",
      description: "Set your targets to build daily momentum.",
      content: (
        <div className="space-y-4">
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Health vision
            <textarea
              className="min-h-[100px] rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="E.g. Improve strength, stay energized, stay disciplined"
              value={profile.goals}
              onChange={(event) => updateField("goals", event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Daily calorie target
            <input
              type="number"
              min={1200}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary"
              value={profile.calorieTarget}
              onChange={(event) => updateField("calorieTarget", Number(event.target.value))}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            When did your abstinence journey start?
            <input
              type="date"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary"
              value={dayjs(profile.abstinenceStart).format("YYYY-MM-DD")}
              onChange={(event) => updateField("abstinenceStart", dayjs(event.target.value).toISOString())}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Preferred skincare reminder hour
            <input
              type="number"
              min={0}
              max={23}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary"
              value={profile.skincareReminderHour}
              onChange={(event) => updateField("skincareReminderHour", Number(event.target.value))}
            />
          </label>
        </div>
      )
    }
  ];

  if (!hydrated) {
    return null;
  }

  const shouldShow = !state.profile;

  return (
    <Dialog open={shouldShow} onClose={() => {}} className="relative z-50">
      <div className="fixed inset-0 bg-black/70 backdrop-blur" aria-hidden="true" />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center px-4 py-8">
          <Dialog.Panel className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0D0F1A]/95 p-10 shadow-glow">
            <Dialog.Title className="text-2xl font-semibold text-white">
              {steps[step].title}
            </Dialog.Title>
            <p className="mt-2 text-sm text-slate-300">{steps[step].description}</p>
            <div className="mt-6">{steps[step].content}</div>
            <div className="mt-10 flex items-center justify-between text-sm text-slate-400">
              <div className="flex items-center gap-2">
                {steps.map((_, index) => (
                  <span
                    key={index}
                    className={`h-2 w-2 rounded-full ${
                      index <= step ? "bg-primary" : "bg-white/20"
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-3">
                {step > 0 && (
                  <button
                    onClick={() => setStep((prev) => Math.max(0, prev - 1))}
                    className="rounded-full border border-white/10 px-6 py-2 text-slate-200 transition hover:bg-white/10"
                  >
                    Back
                  </button>
                )}
                {step < steps.length - 1 ? (
                  <button
                    onClick={() => setStep((prev) => Math.min(steps.length - 1, prev + 1))}
                    className="rounded-full bg-primary px-6 py-2 font-semibold text-white transition hover:bg-primary/80"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    className="rounded-full bg-primary px-6 py-2 font-semibold text-white transition hover:bg-primary/80"
                  >
                    Launch Dashboard
                  </button>
                )}
              </div>
            </div>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  );
}
