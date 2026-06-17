# CLAUDE.md — Flow AI Constitution

> **Flow** is an open-source AI coworker workspace. It integrates Slack, Notion, and GitHub, using Google Gemini as the LLM backbone. This file governs all AI-assisted development in this repo.

---

## Repository Structure

```
flow/
├── apps/web/                    # Next.js 15 web application
│   ├── app/                     # App Router pages and API routes
│   │   ├── (app)/               # Protected routes (Clerk auth required)
│   │   │   ├── focus/           # AI chat workspace
│   │   │   ├── explore/         # Autonomous sandbox (GitHub Actions)
│   │   │   ├── playbook/        # Skill library editor
│   │   │   ├── connect/         # Integration status dashboard
│   │   │   ├── ground/          # Team context viewer
│   │   │   └── settings/        # Settings (stub)
│   │   └── api/                 # API routes
│   │       ├── agent/route.ts   # Gemini streaming chat + tool calls
│   │       ├── explore/         # Sandbox job creation and polling
│   │       ├── ground/          # Read and synthesize ground.md
│   │       ├── playbook/        # List and publish skills
│   │       └── connect/         # Integration health checks
│   ├── components/
│   │   ├── layout/              # sidebar.tsx, topbar.tsx
│   │   └── agent/               # message-bubble, pr-preview, explore-terminal, streaming-cursor
│   ├── hooks/
│   │   ├── use-agent-stream.ts  # useChat() wrapper for Gemini streaming
│   │   ├── use-connect-status.ts # Poll /api/connect/health every 30s
│   │   └── use-explore-job.ts   # Sandbox job state + polling
│   ├── lib/                     # Service clients and utilities
│   │   ├── env.ts               # Zod-validated env vars (single source of truth)
│   │   ├── db.ts                # Prisma singleton
│   │   ├── cn.ts                # clsx + tailwind-merge helper
│   │   ├── agent-tools.ts       # Gemini tool definitions (Slack, Notion)
│   │   ├── skills.ts            # Skill file parser (YAML frontmatter)
│   │   ├── ground.ts            # Ground synthesis (Slack/Notion → Gemini → markdown)
│   │   ├── slack.ts             # Slack API client (with demo fallback)
│   │   ├── notion.ts            # Notion API client (with demo fallback)
│   │   ├── github.ts            # GitHub Actions + PR API client
│   │   ├── demo-data.ts         # Seeded fixtures for demo mode
│   │   └── explore-sim.ts       # Demo sandbox time-based simulator
│   ├── store/
│   │   └── session.ts           # Zustand store: sessionId persistence
│   ├── prisma/
│   │   └── schema.prisma        # Session, Message, ExploreJob, Skill models
│   ├── middleware.ts            # Clerk auth — protects all (app)/* routes
│   └── .env.example             # Required + optional env vars
├── packages/
│   ├── types/src/index.ts       # Shared TypeScript types across apps
│   └── ui/src/                  # Design tokens exported as CSS vars + Tailwind
│       ├── tokens/colors.ts     # Color palette (primary #F06E1D, surfaces, text)
│       ├── tokens/typography.ts # Font stacks (GT Walsheim, Inter, JetBrains Mono)
│       ├── tokens/spacing.ts    # 8px grid values
│       └── tokens/motion.ts     # Duration and easing constants
├── services/
│   ├── clarity/                 # Code quality scanner (`pnpm clarity:scan`)
│   └── explore-agent/           # GitHub Actions sandbox runner (index.js)
├── skills/                      # Skill markdown files (frontmatter + body)
│   ├── clarity.md               # Clarity scan & fix
│   ├── code-review.md           # PR code review
│   ├── ground-synthesis.md      # Update memory/ground.md
│   ├── pr-summary.md            # Summarize GitHub PRs
│   └── slack-digest.md          # Summarize Slack threads
├── memory/
│   └── ground.md                # Synthesized team context — loaded at every agent session
├── .github/workflows/
│   ├── ci.yml                   # Typecheck + lint + test on push/PR
│   └── explore-agent.yml        # Sandbox workflow_dispatch runner
├── turbo.json                   # Turborepo task pipeline
├── pnpm-workspace.yaml          # Workspace: apps/*, packages/*, services/*
└── vercel.json                  # Vercel deploy config
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15.3.2 (App Router), React 19 |
| Language | TypeScript (strict) |
| Auth | Clerk |
| Database | PostgreSQL via Neon, Prisma ORM |
| LLM | Google Gemini 2.0 Flash (`@ai-sdk/google`) |
| State | Zustand |
| Styling | Tailwind CSS |
| Testing | Vitest |
| Monorepo | pnpm workspaces + Turborepo 2.5.4 |
| Runtime | Node.js 22+ |

---

## Development Workflows

### Setup
```bash
pnpm install
cd apps/web && cp .env.example .env.local  # fill in credentials
pnpm db:generate        # prisma generate
pnpm db:push            # push schema to DB
```

### Common Commands (run from repo root)
```bash
pnpm dev                # start all apps in parallel (Turbo)
pnpm build              # build all packages and apps
pnpm lint               # ESLint across all packages
pnpm typecheck          # tsc --noEmit across all packages
pnpm test               # Vitest across all packages
pnpm format             # Prettier
pnpm clarity:scan       # run code quality scanner before shipping
```

### Adding a New Page
1. Create route under `apps/web/app/(app)/your-page/page.tsx`
2. Add nav item to `apps/web/components/layout/sidebar.tsx`
3. Create any API route under `apps/web/app/api/your-page/route.ts`
4. Validate Clerk session at the top of every API route handler

### Adding a New API Route
```typescript
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // ... handler logic
}
```

### Adding a New Service Client
1. Create `apps/web/lib/your-service.ts`
2. Export a function, not a class instance (for SSR compatibility)
3. Check `env.YOUR_API_KEY` before use; fall back to demo data if missing
4. Never import this file from a component — only from API routes or `lib/`

---

## Architecture Patterns

### API Flow (Browser → Next.js → External)
```
Component → useHook() → fetch('/api/route') → API Route → lib/service.ts → External API
```
- Never call external APIs directly from components or hooks
- All secrets live in API routes and lib files only
- Hooks poll or stream from `/api/*` endpoints

### Chat (Focus Page)
1. `useAgentStream` (wraps Vercel AI SDK `useChat`) POSTs to `/api/agent`
2. API loads `memory/ground.md` as system context
3. Gemini streams response; may call tools defined in `lib/agent-tools.ts`
4. Tool results (Slack messages, Notion pages) are injected back into the stream
5. Messages persisted to DB (Session + Message models) best-effort

### Sandbox (Explore Page)
1. POST `/api/explore` with `{ description }` → creates `ExploreJob`
2. Dispatches `explore-agent.yml` via GitHub Actions `workflow_dispatch`
3. Frontend polls `/api/explore/[jobId]` every 1.5s
4. Demo mode: `explore-sim.ts` simulates steps over ~11.5s
5. On success: `prUrl` returned, agent displays PR preview card

### Skill Publishing (Playbook Page)
1. User writes skill (title, slug, description, body markdown)
2. POST `/api/playbook/publish` → serializes to `skills/{slug}.md` via GitHub API
3. GET `/api/playbook` reads all `skills/*.md` files with frontmatter parsing

### Ground Synthesis
1. `/api/ground/synthesize` triggered by Vercel Cron or manually
2. Fetches recent Slack + Notion activity
3. Sends to Gemini with current `ground.md` for synthesis
4. Commits updated `memory/ground.md` via GitHub API

---

## Prisma Schema (Key Models)

```prisma
model Session   { id, userId, messages[], createdAt, updatedAt }
model Message   { id, sessionId, role, content, toolCalls?, createdAt }
model ExploreJob { id, userId, runId?, description, status, prUrl?, prNumber?, createdAt, updatedAt }
model Skill     { id, slug (unique), title, description, content, publishedAt?, createdAt, updatedAt }
```

After changing `schema.prisma`, run `pnpm db:generate && pnpm db:push`.

---

## Environment Variables

All validated with Zod in `apps/web/lib/env.ts`. Never access `process.env` directly — always import from `env.ts`.

**Required:**
```
DATABASE_URL                        # PostgreSQL connection string (Neon pooled)
DIRECT_DATABASE_URL                 # Non-pooled connection for migrations
GOOGLE_GENERATIVE_AI_API_KEY        # Gemini API key
GITHUB_TOKEN                        # PAT with repo + actions scope
GITHUB_OWNER                        # e.g. bkuenzi
GITHUB_REPO                         # e.g. flow
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY   # Clerk public key
CLERK_SECRET_KEY                    # Clerk secret key
```

**Optional:**
```
SLACK_BOT_TOKEN       # If absent, uses demo-data.ts fixtures
NOTION_API_KEY        # If absent, uses demo-data.ts fixtures
CRON_SECRET           # Bearer token for /api/ground/synthesize cron
MERIDIAN_DEMO_MODE=1  # Serve all demo fixtures without real credentials
```

---

## Demo Mode

Set `MERIDIAN_DEMO_MODE=1` to run without Slack/Notion credentials. All service clients check this flag and return fixtures from `lib/demo-data.ts`. The explore sandbox uses `lib/explore-sim.ts` instead of dispatching a real GitHub Actions run.

---

## CI/CD

**CI (`ci.yml`):** Runs on push to `main` and `claude/**` branches, and on PRs targeting `main`.
Steps: `pnpm install` → `prisma generate` → `typecheck` → `lint` → `test`

**Sandbox (`explore-agent.yml`):** `workflow_dispatch` triggered by `/api/explore`. Inputs: `job_id`, `repo`, `issue_description`. Runs `services/explore-agent/index.js` to apply fix, run tests, and open a PR.

**Deploy:** Vercel for the web app. Vercel Cron calls `/api/ground/synthesize` daily.

---

## 1. Colors

**Never use raw hex values in component files.**

All colors come from `packages/ui/src/tokens/colors.ts` or the CSS variables in `globals.css`.
In Tailwind: use semantic class names like `text-text-primary`, `bg-surface`, `border-border`.
In inline styles (rare): use `var(--color-primary)`, never `#F06E1D`.

The CI lint rule `no-hardcoded-hex` will fail the build if you violate this.

## 2. Typography

- Headings: `font-brand` (GT Walsheim → Inter fallback)
- Body: `font-body` (Inter)
- Code: `font-mono` (JetBrains Mono)
- Never use `font-sans` or raw `font-family` in component files.

## 3. Spacing

**8px grid only.** Use Tailwind spacing that maps to: 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24.
Avoid arbitrary values like `p-[13px]`. If you need a non-grid value, question the design.

## 4. Shape

`--radius-base: 16px`. Flow is rounder than typical SaaS — this softness is intentional.
Use `rounded` (16px), `rounded-sm` (8px), `rounded-lg` (24px), `rounded-pill` (9999px).

## 5. Motion

- Fast interactions (hover, focus): `duration-fast` (150ms)
- State changes: `duration-[var(--duration-base)]` (200ms)
- Panel transitions: `duration-moderate` (300ms)
- Easing: `ease-standard` — never bounce, never spring for UI chrome
- Always respect `prefers-reduced-motion`

## 6. Shadows

Use `shadow-sm`, `shadow`, `shadow-lg` only — these map to the warm-tinted shadows.
Never use default Tailwind shadows (`shadow-black/50` etc.).

## 7. Components

If a pattern appears in 3+ places, extract it to `packages/ui/src/components/`.
Every new component in `packages/ui` needs a `.stories.tsx` file, or add `// @no-story` with a reason.

## 8. Voice

Flow is calm and direct. Never urgent.
- "Done." not "Great work!"
- "Something didn't land — try again." not "An unexpected error occurred."
- "Flow is thinking..." not "Loading..."
- No exclamation marks in UI copy.

## 9. Architecture

- API calls from the browser → Next.js API routes (`apps/web/app/api/`)
- All service clients → `apps/web/lib/` (db, github, slack, notion, gemini)
- Shared logic → `packages/`
- No direct `fetch()` calls to external APIs from component files — always go through API routes

## 10. Security

- All environment variables validated with zod at `apps/web/lib/env.ts`
- Never log secrets, tokens, or database URLs
- All user input sanitized before database writes
- API routes: validate the Clerk session before any data access

## 11. Prohibited

- Lorem ipsum anywhere
- TODOs without a GitHub issue number: `// TODO(#123): ...`
- `console.log` in production code
- Inline styles (except `style={{ var... }}` for CSS custom properties)
- Hardcoded user IDs, repo names, or workspace IDs
- `any` type — use `unknown` + narrowing

## 12. Clarity Compliance

Run `pnpm clarity:scan` before adding new features.
Fix all violations before shipping. The scan catches: CSS drift, logic duplication, unused exports, stale skills.

---

*Edit this file only with `ALLOW_CLAUDE_MD_CHANGE=1` set — the pre-commit hook enforces this.*
