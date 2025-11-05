"use client";

import { AppShell } from "../components/common/app-shell";
import { OnboardingModal } from "../components/onboarding/onboarding-modal";
import { ProfileWidget } from "../components/dashboard/profile-widget";
import { CalorieWidget } from "../components/dashboard/calorie-widget";
import { ExerciseWidget } from "../components/dashboard/exercise-widget";
import { AbstinenceWidget } from "../components/dashboard/abstinence-widget";
import { SkincareWidget } from "../components/dashboard/skincare-widget";
import { WidgetToggle } from "../components/dashboard/widget-toggle";
import { useAuraState } from "../hooks/useAuraState";

export default function DashboardPage() {
  return (
    <AppShell>
      <OnboardingModal />
      <DashboardContent />
    </AppShell>
  );
}

function DashboardContent() {
  const { state } = useAuraState();

  const shouldRender = (widget: string) =>
    state.widgetPreferences.find((item) => item.widget === widget)?.enabled ?? true;

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <div className="grid gap-6">
        {shouldRender("profile") && <ProfileWidget />}
        <div className="grid gap-6 lg:grid-cols-2">
          {shouldRender("calories") && <CalorieWidget />}
          {shouldRender("abstinence") && <AbstinenceWidget />}
        </div>
        {shouldRender("exercise") && <ExerciseWidget />}
      </div>
      <div className="grid gap-6">
        {shouldRender("skincare") && <SkincareWidget />}
        <WidgetToggle />
      </div>
    </div>
  );
}
