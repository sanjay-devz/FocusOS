# FocusOS web and mobile architecture

FocusOS is a responsive website and installable Progressive Web App. The same application runs in desktop browsers and mobile browsers; on Android, Chrome can install it to the home screen and launch it in a standalone app window. There is no native Android project. The shared visual system follows `main.html`: sky gradient, Fredoka/Nunito/Space Mono typography, thick indigo outlines, bright cartoon surfaces, and offset shadows.

## Runtime architecture

```mermaid
flowchart LR
  Browser[Desktop / mobile browser] --> UI[Responsive React app]
  UI --> Store[Local browser storage]
  SW[Service worker] --> Cache[App shell and static assets]
  Browser --> SW
  UI --> API[Supabase Auth and REST]
  API --> DB[(Postgres + RLS)]
  Edge[Supabase Edge Functions] --> DB
  Edge --> Gemini[Gemini API]
```

The web client is installable and caches the app shell for offline launch. User data is currently stored in browser `localStorage` on the current device. The Supabase schema is groundwork only: authentication, remote CRUD, multi-device sync, conflict resolution, and server functions still need implementation. When connected, Postgres will be authoritative and row-level security will enforce private account boundaries. Never put a Gemini key or Supabase service-role key in browser code.

## Web structure

- `src/workspace`: responsive application screens, navigation, and UI state.
- `src/main.tsx`: React entry point and service-worker registration.
- `public`: install icons and static assets.
- `vite.config.ts`: web build and PWA manifest/service-worker configuration.
- `supabase/migrations`: backend schema and security policies, independent of UI build.

The current page shell has Home, Calendar, Roadmap, Progress, and Profile. Tasks can be created and completed locally. The other sections are responsive product screens using demonstration content until persistence and backend operations are connected.

## Data boundaries

Each account should own an independent private workspace. Shared projects are an opt-in boundary whose members receive only granted permissions. Personal calendars, reviews, roadmaps, and analytics remain private by default. The initial SQL migration defines UUID-owned tables and RLS. Shared-project membership changes are reserved for a trusted Edge Function so clients cannot bypass invitation acceptance.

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
```

## API boundaries

Normal private CRUD will use the authenticated Supabase client and RLS. Edge Functions handle trusted validation, external AI, invitations, import orchestration, and rate limiting. Functions derive identity from a verified JWT, validate payload size and schema, and return consistent errors: `{ "error": { "code": "...", "message": "..." } }`.

| Operation | Request | Response | Validation |
|---|---|---|---|
| `generate-daily-plan` | `{ local_date, timezone, available_windows, task_ids? }` | `{ plan_id, items[], warnings[] }` | JWT, quota, owned tasks, calendar conflicts, allowed hours, strict model schema |
| `reschedule-tasks` | `{ plan_id, changes[] }` | `{ applied[], rejected[] }` | Plan/task ownership, legal state transitions, overlap and deadline checks |
| `review-progress` | `{ period, local_date, answers }` | `{ review_id, summary? }` | JWT, bounded input, private review ownership |
| `import-roadmap` | `{ import_id, parsed_items[] }` | `{ accepted[], skipped[], duplicates[] }` | JWT, limits, ownership, idempotency, relationship checks |
| `send-invitation` | `{ project_id, invitee, role }` | `{ invitation_id, expires_at }` | JWT, owner/editor permissions, explicit recipient and rate limit |

AI suggestions never directly modify tasks or calendar entries. The server validates proposed changes and the user confirms material changes before they are committed.

## PWA behavior

The manifest uses standalone display mode and app icons. During installation, the service worker caches the production HTML, JS, CSS, and icons. It uses a network-first page navigation strategy with an offline fallback. Install prompts are browser-controlled and are not guaranteed on every browser or visit. Chrome on Android requires a secure HTTPS deployment for installation; `localhost` is suitable for development.
