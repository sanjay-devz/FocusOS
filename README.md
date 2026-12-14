# FocusOS

FocusOS is an Android-first personal planning app that turns a roadmap into an adaptive daily plan. The product specification is being delivered in phases; the current repository starts with Phase 0 artifacts and a minimal Phase 1 Android foundation.

## Project status

- Phase 0: architecture, data model, API boundaries, milestones, and acceptance criteria documented in [`docs/architecture.md`](docs/architecture.md) and [`docs/implementation-plan.md`](docs/implementation-plan.md).
- Phase 1: native Android project scaffold, Compose dashboard, and five-destination navigation shell.
- Backend groundwork: initial Supabase schema migration with per-user RLS and project role policies.
- Supabase client authentication, sync, roadmap CRUD, import, and AI planning are not yet implemented.

## Build

Open this directory in Android Studio and sync the Gradle project. The project requires a compatible JDK and Android SDK. The current execution environment does not include Java, so a local Gradle build could not be run here.

## Security and cost

No API secrets belong in the Android app. Gemini calls must go through an authenticated server-side function. Supabase row-level security is required for every private table. Paid billing must remain disabled unless explicitly approved.
