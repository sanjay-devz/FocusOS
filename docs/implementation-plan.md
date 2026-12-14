# FocusOS web implementation plan

The product is a responsive web application and installable PWA for Android Chrome. Do not create a separate native Android client.

| Phase | Deliverable | Acceptance criteria |
|---|---|---|
| 0 Product and architecture | Web/PWA architecture, screen map, data model, API boundaries | Privacy boundaries, user journeys, schemas, and validation responsibilities are documented |
| 1 Web foundation | Responsive React app, design system, routing/navigation, installable PWA | Desktop and mobile layouts work; app installs from Chrome over HTTPS; cached app shell launches offline |
| 2 Backend and accounts | Supabase auth, profiles, migrations, RLS | Two accounts cannot read/write each other’s private rows; shared-project permissions are enforced |
| 3 Roadmap and tasks | Goal/phase/milestone/task management, browser persistence, sync | CRUD and status rules validate; offline writes survive reload; conflicts are surfaced |
| 4 Obsidian import | Markdown/ZIP parser, editable preview, dedupe, report | Nested headings, checkboxes, dates, and tags work; repeated imports do not duplicate content |
| 5 Calendar | Availability, events, day/week/month views, reminders | Scheduling prevents conflicts and out-of-hours placement; timezone behavior is explicit |
| 6 AI planning | Authenticated Gemini Edge Function and plan review | Strict schemas, quotas, server validation, user confirmation, and version history are enforced |
| 7 Routines and reviews | Check-ins and daily/weekly reflections | Private persistence, offline behavior, and review summaries work |
| 8 Analytics and collaboration | Metrics, invitations, shared projects, export/deletion | Metrics derive from stored facts; role access is enforced by RLS; export/deletion work |

## Current implementation

The web/PWA shell is implemented with Home, Calendar, Roadmap, Progress, and Profile screens. The home screen supports creating and completing tasks, with task state persisted in browser local storage. The PWA manifest, icons, service worker, responsive navigation, and install affordance are configured. A Supabase schema/RLS migration exists but has not been applied to a project. Authentication, remote data, real calendar/roadmap mutations, import, AI, and account workflows remain future work. No API keys or paid services are configured.
