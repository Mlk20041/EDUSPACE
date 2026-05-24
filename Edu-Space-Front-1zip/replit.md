# EduSpace — Plateforme Académique

Application web académique avec trois portails utilisateurs : Étudiant, Enseignant, et Agent Pédagogique.

## Run & Operate

- `pnpm --filter @workspace/eduspace run dev` — run the dev server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (SPA), wouter routing
- UI: shadcn/ui, Tailwind CSS, framer-motion, Recharts
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`

## Where things live

- `artifacts/eduspace/src/pages/` — all page components (etudiant/, enseignant/, agent/)
- `artifacts/eduspace/src/components/` — shared components (AgentSidebar, etc.)
- `artifacts/eduspace/src/data/mockData.ts` — all mock data (types exported: AgentStudent, AgentTeacher, etc.)
- `artifacts/eduspace/src/App.tsx` — routing with AgentGuard route protection

## Agent Pédagogique Portal

**Authentication:** Matricule `agent001` / Password `Agent@2025`. All `/agent/*` routes are protected by `AgentGuard` (redirects to `/login/agent` if not logged in). Logout clears sessionStorage.

**Pages:**
- `/agent/dashboard` — full KPI dashboard (comptes, emplois du temps, notes blocks + charts + alerts + quick actions)
- `/agent/comptes/etudiants` — student account management with comprehensive detail panel (personal info, account status, re-enrollment file with payment + document checklist + verify toggles + 4 actions, grade summary, audit trail) + add student modal
- `/agent/comptes/enseignants` — teacher account management with detail panel (personal info, teaching load, weekly schedule, grade submission status) + add teacher modal
- `/agent/emploi-du-temps` — timetable (weekly grid with conflict detection + save to state), rooms management tab, groups management tab
- `/agent/notes` — grade validation & publication workflow
- `/agent/calendrier` — academic calendar with event annotation
- `/agent/notifications` — message composer with templates + send history
- `/agent/rapports` — reports with charts + PDF/Excel export buttons

## Architecture decisions

- Mock data lives entirely in `mockData.ts` — no API calls, all state managed locally with React useState
- Route protection: simple sessionStorage flag (`agentLoggedIn`) checked in `AgentGuard` wrapper component
- Sliding detail panels use framer-motion `x: "100%"` animation for native app feel
- All three portals (Étudiant, Enseignant, Agent) coexist in the same SPA with separate route namespaces

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- The Vite config requires `PORT` and `BASE_PATH` env vars from the workflow
- `wouter` is used instead of react-router — use `useLocation` / `Link` / `Switch` / `Route` from wouter
- Agent sidebar active-link detection uses `startsWith` so `/agent/comptes/etudiants` and `/agent/comptes/enseignants` both highlight correctly

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
