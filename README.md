# Simple Tracker

A simple workout tracker: build a plan (or bring your own routine), log workouts with
"last time" next to every set, see body and strength analytics, and do weekly check-ins
with measurements and progress photos.

- Web app (installable to the phone home screen), built with React + Vite + TypeScript.
- v1 keeps all data on the device (localStorage). Account sync with Supabase is the next step.

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # production build in dist/
```

## Where things live

- `src/data/exercises.ts`: exercise library, equipment lists and gym presets
- `src/lib/plan.ts`: plan builder and routine text parser
- `src/lib/stats.ts`: last time, targets, personal bests, weight trend
- `src/lib/store.ts`: app state and local storage
- `src/screens/`: one file per screen
- `public/figures/<exercise-id>.jpg`: anatomy renders (placeholder shown until added)
