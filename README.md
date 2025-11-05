# AuraHealth 1.0

AuraHealth is an all-in-one wellness hub that unifies fitness, nutrition, mental discipline, and skincare into an elegant Next.js web experience. The interface blends a modern neon-glass aesthetic with actionable insights so users stay motivated every day.

## ✨ Core Highlights

- **Onboarding & Profile** – Guided multi-step intake captures bio data, goals, discipline streak, and skincare preferences. Profile editing stays one tap away from the 3-dot menu.
- **Customizable Dashboard** – Widgets for profile snapshot, calorie tracking, exercise stats, abstinence streak, and skincare reminders can be toggled per-user.
- **Nutrition Intelligence** – Timeline of meals with manual logging, recipe notes, and an AuraVision photo upload that simulates AI macro estimation.
- **Exercise Hub** – Four training pillars (Home, Gym, Cardio, Mindfulness) with daily/weekly/monthly tracking, quick logging, checklist, and a home workout builder with integrated timer.
- **Local Persistence** – All data is stored in the browser using `localStorage`, so sessions persist without a backend.

## 🧱 Tech Stack

- [Next.js 14](https://nextjs.org/) with the App Router
- [React 18](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/) for rapid styling
- TypeScript for end-to-end typing

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to explore the dashboard. Nutrition tools live under `/nutrition` and training features under `/exercise`.

## 🧪 Production Build

```bash
npm run build
npm start
```

## 📦 Deployment

The project is configured for seamless Vercel deployment. A production build has been published to:

```
https://agentic-c6a0840c.vercel.app
```

## 🗂️ Project Structure

```
app/
  page.tsx             # Main dashboard
  nutrition/           # Nutrition intelligence hub
  exercise/            # Exercise planner and trackers
components/            # UI building blocks and widgets
hooks/                 # Local storage + global state helpers
lib/                   # Types and utilities
```

## 📌 Notes & Extensions

- AuraVision AI meal scanning currently simulates results with heuristic templates. Swap in a real API for production scenarios.
- Local storage keeps data on-device. Introduce Supabase or any database to sync across devices.
- Tailwind theming is centralized in `tailwind.config.ts` for quick palette or typography adjustments.

Enjoy building with AuraHealth!
