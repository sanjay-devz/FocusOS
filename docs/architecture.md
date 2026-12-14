# FocusOS architecture

## Product boundaries

Each account owns an independent private workspace. A shared project is a separate, opt-in boundary whose members receive only the permissions granted to that project. Personal calendars, reviews, analytics, roadmap items, and AI history are private by default.

## Runtime architecture

```mermaid
flowchart LR
  UI[Compose screens] --> VM[ViewModels / use cases]
  VM --> Repo[Repository interfaces]
  Repo --> Room[(Room cache + outbox)]
  Repo --> API[Supabase client / Edge Functions]
  API --> PG[(Postgres + RLS)]
  API --> Storage[Supabase Storage, only for files]
  Edge[Authenticated Edge Functions] --> PG
  Edge --> Gemini[Gemini API]
  Worker[WorkManager sync / reminders] --> Repo
```

The Android client is an offline-friendly presentation and cache layer. PostgreSQL is authoritative after sync. All writes carry ownership context from the authenticated JWT; the server derives identity from that JWT rather than trusting a client-supplied `user_id`. A local outbox records pending mutations and their base server revision so conflict resolution can detect concurrent edits.

## Android modules

Begin as a single Gradle application with package boundaries, then split modules when build ownership becomes useful:

- `app`: Compose shell, navigation, theme, and dependency injection.
- `core/model`: domain models and status transitions.
- `core/database`: Room entities, DAOs, and migrations.
- `core/network`: Supabase/API clients and serialization.
- `core/common`: clock, result/error types, and validation.
- `feature/*`: authentication, home, roadmap, tasks, import, calendar, planning, routines, reviews, analytics, collaboration, and settings.

UI state flows from repositories through use cases and ViewModels. Screens do not access the database or network directly. Pure rules such as task transitions, availability windows, overlap checks, and plan validation stay in application code.

## Data model

```mermaid
erDiagram
  profiles ||--o{ goals : owns
  goals ||--o{ roadmap_phases : contains
  roadmap_phases ||--o{ milestones : contains
  milestones ||--o{ tasks : groups
  profiles ||--o{ tasks : owns
  profiles ||--o{ calendar_events : owns
  profiles ||--o{ routines : owns
  routines ||--o{ routine_logs : records
  profiles ||--o{ ai_plans : owns
  ai_plans ||--o{ ai_plan_items : contains
  ai_plans ||--o{ ai_plan_versions : versions
  profiles ||--o{ daily_reviews : writes
  profiles ||--o{ weekly_reviews : writes
  profiles ||--o{ progress_logs : records
  profiles ||--o{ obsidian_imports : imports
  shared_projects ||--o{ project_members : grants
  shared_projects ||--o{ project_tasks : contains
  profiles ||--o{ project_members : joins
```

All IDs are UUIDs. Owned tables include `user_id`, `created_at`, and `updated_at`; timestamps are UTC. Profile timezone stores the IANA timezone used to interpret local availability and dates. Roadmap parent-child consistency is enforced by foreign keys and server validation. RLS policies scope private records to `auth.uid()`. Project rows additionally require a project membership and the required role. Shared project tasks use their own table to avoid weakening personal task isolation.

## Screen map

```mermaid
flowchart TD
  Splash --> Auth
  Auth --> Onboarding --> Home
  Home --> Calendar
  Home --> Roadmap
  Home --> Progress
  Home --> Profile
  Roadmap --> Goal --> Phase --> Milestone --> Task
  Roadmap --> Import[Obsidian import wizard]
  Home --> Planner[AI daily planner]
  Home --> Routines
  Home --> Reviews[Daily / weekly review]
  Profile --> Settings
  Profile --> Collaboration
  Calendar --> Event
```

Primary navigation is Home, Calendar, Roadmap, Progress, Profile. Authentication and onboarding precede the shell. Task detail, goal/phase/milestone detail, event detail, routine check-in, focus session, review, import, collaboration, export, and deletion are nested flows launched from their owning feature.

## API boundaries

Normal user-owned CRUD uses the authenticated Supabase client and RLS. Edge Functions handle operations requiring trusted validation, external AI, invitations, import orchestration, or rate limiting. Every function validates JWT, payload schema and size, ownership, and rate limits; errors use `{ "error": { "code": "...", "message": "..." } }`.

| Operation | Request | Response | Server checks |
|---|---|---|---|
| `generate-daily-plan` | `{ local_date, timezone, available_windows, task_ids? }` | `{ plan_id, items[], warnings[] }` | JWT, plan quota, owned tasks, calendar conflicts, allowed hours, strict model schema |
| `reschedule-tasks` | `{ plan_id, changes[] }` | `{ applied[], rejected[] }` | JWT, plan ownership, task ownership, legal transitions, overlap and deadline validation |
| `review-progress` | `{ period, local_date, answers }` | `{ review_id, summary? }` | JWT, bounded input, private review ownership; suggestions marked separately from facts |
| `import-roadmap` | `{ import_id, parsed_items[] }` | `{ accepted[], skipped[], duplicates[] }` | JWT, size limits, ownership, idempotency key, relationship validation |
| `send-invitation` | `{ project_id, invitee, role }` | `{ invitation_id, expires_at }` | JWT, owner/editor rights, rate limit, explicit recipient |

AI suggestions never directly mutate calendar or task state. The server validates each proposed change and returns rejected items with reason codes. The client asks the user to confirm material changes before submitting them.

## Privacy, sync, and AI

Only compact task and availability facts needed for a planning request are sent to Gemini. Personal notes and full history are excluded by default. Plan prompts and structured outputs are versioned; generated plans preserve a before/after audit version. Invalid output is rejected. Sync merges by server revision and surfaces conflicts instead of silently overwriting newer server data. Deletion and export are explicit account workflows.
