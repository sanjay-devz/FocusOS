# FocusOS

FocusOS is a responsive planning website that can be installed from Chrome on Android as a Progressive Web App. It uses one web codebase for desktop, mobile browsers, and the installed home-screen experience.

## Run locally

```sh
npm install
npm run dev
```

Open the local Vite URL in a browser. Create a production build with `npm run build`; preview it with `npm run preview`.

## Install on Android

Deploy the built site to an HTTPS host, open it in Chrome on Android, then choose **Install app** or **Add to Home screen** from Chrome’s menu. When Chrome exposes its install prompt, FocusOS also shows an in-app install button. Installation is browser-controlled and may not be offered until the site meets Chrome’s criteria.

The service worker caches the production app shell, scripts, styles, and icons so the site can launch offline after its first successful load. The current prototype stores task changes in the current browser’s local storage; it does not yet sync between devices or provide account sign-in.

## Project status

- Responsive web/PWA foundation: implemented.
- Home, Calendar, Roadmap, Progress, and Profile views: implemented as the first UI increment.
- Local task creation and completion: implemented.
- Supabase database/RLS migration: drafted in [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql); not yet applied to a project.
- Accounts, cloud sync, Obsidian import, full CRUD, and AI planning: not yet implemented.

Architecture and delivery phases are in [`docs/architecture.md`](docs/architecture.md) and [`docs/implementation-plan.md`](docs/implementation-plan.md).

## Privacy and cost

No external API keys are embedded in the client. Gemini calls must go through an authenticated server-side function. Never expose the Supabase service-role key in browser code. No paid service is configured.
