# Implementation plan and acceptance criteria

The source specification is phased so each increment remains reviewable. This plan is the baseline; completed work must be updated as implementation proceeds.

| Phase | Deliverable | Acceptance criteria |
|---|---|---|
| 0 Product and architecture | Architecture, screens, data model, API boundaries, milestones | Privacy boundaries, core flows, schemas, and validation responsibilities are documented |
| 1 Android foundation | Compose app, theme, navigation, reusable UI, auth/onboarding shell | App launches; five destinations navigate; loading, empty, and error states are usable; no embedded secrets |
| 2 Backend and accounts | Supabase auth, profiles, migrations, RLS | Two independent accounts cannot read/write each other's private rows; project permissions tested |
| 3 Roadmap and tasks | Goal/phase/milestone/task CRUD and local cache | Hierarchy and status rules validate; offline reads and queued writes survive restart |
| 4 Obsidian import | Markdown/ZIP parser, editable preview, dedupe, report | Nested headings, checkboxes, dates, tags, and repeat imports are handled without executing content |
| 5 Calendar foundations | Availability, events, day/week/month views, reminders | Scheduling prevents overlap and out-of-hours placements; timezone behavior is explicit |
| 6 AI planning | Secure Gemini Edge Function and plan review | Strict schema, quotas, server validation, user confirmation, and version history are enforced |
| 7 Routines and reviews | Check-ins and daily/weekly reflections | Private persistence, offline behavior, and review summaries work |
| 8 Analytics and collaboration | Metrics, invitations, shared projects, export/deletion | Metrics derive from stored facts; role access is enforced by RLS; export/deletion are complete |

## Current increment

Phase 0 artifacts, the Phase 1 project shell, and initial database/RLS groundwork are checked in. The Android auth and onboarding flows, Supabase client integration, Edge Functions, migration execution, and all subsequent product features remain future implementation work. No paid services or API secrets are configured.
