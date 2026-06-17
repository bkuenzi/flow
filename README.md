# Flow — Open-Source AI Coworker

Flow is an open-source AI coworker workspace. It surfaces team context, reads live Slack and Notion data, runs autonomous code-fix agents against real repos, and lets your team publish reusable skills — all from a single URL.

Built on Next.js 15, Google Gemini, and Vercel. Runs at $0/month on free tiers.

---

## The 5 Primitives

| Surface | Route | What it does |
|---------|-------|-------------|
| **Focus** | `/focus` | Chat with Gemini, pre-loaded with your team context and live Slack/Notion tools |
| **Explore** | `/explore` | Describe a bug → GitHub Actions agent analyzes it → real PR |
| **Playbook** | `/playbook` | Write, publish, and invoke reusable team expertise as Markdown skills |
| **Connect** | `/connect` | Live health dashboard for Slack, Notion, and GitHub integrations |
| **Ground** | `/ground` | Team context viewer — auto-synthesized daily from recent activity |

---

## Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 15 App Router | Streaming RSC + API routes in one deploy |
| AI | Vercel AI SDK + `@ai-sdk/google` (Gemini 2.5 Flash) | Free tier, streaming, tool use |
| Database | Neon Postgres + Prisma | Serverless Postgres, zero cold-start penalty |
| Auth | Clerk (optional) | Drop-in; works without it in demo mode |
| Monorepo | pnpm + Turborepo | `apps/web`, `packages/ui`, `packages/types`, `services/clarity` |
| Deploy | Vercel | Edge + cron jobs for daily ground synthesis |

**Cost at demo scale: $0/month**

---

## Quick Start

### Prerequisites

- Node 22+, pnpm 9+
- A Google AI Studio API key (free at [ai.google.dev](https://ai.google.dev))
- A Neon Postgres database (free tier at [neon.tech](https://neon.tech))
- A GitHub personal access token with `repo` + `actions` scope

### Install

```bash
git clone https://github.com/bkuenzi/flow
cd flow
pnpm install
```

### Configure

```bash
cp apps/web/.env.example apps/web/.env.local
```

Required variables:

```env
DATABASE_URL=                        # Neon connection string
GOOGLE_GENERATIVE_AI_API_KEY=        # Google AI Studio key
GITHUB_TOKEN=                        # PAT with repo + actions scope
GITHUB_OWNER=your-github-username
GITHUB_REPO=flow
```

Optional — leave blank to run in demo mode with seeded data:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=   # Clerk auth
CLERK_SECRET_KEY=
SLACK_BOT_TOKEN=                     # Real Slack workspace
NOTION_API_KEY=                      # Real Notion workspace
CRON_SECRET=                         # Protects /api/ground/synthesize
MERIDIAN_DEMO_MODE=1                 # Force demo data regardless of tokens
```

### Run locally

```bash
pnpm dev          # starts Next.js dev server at localhost:3000
pnpm test         # runs Vitest unit tests
pnpm clarity:scan # code quality scan (must pass before commit)
```

### Database setup

```bash
cd apps/web
pnpm dlx prisma db push   # apply schema to Neon
```

---

## Demo Mode

Set `MERIDIAN_DEMO_MODE=1` to run the full app with pre-seeded Slack messages, Notion pages, and simulated GitHub Actions — no real credentials needed. All 5 surfaces work; Explore uses a simulated agent loop.

---

## Repo Structure

```
apps/web/
  app/
    (app)/          # Authenticated shell: sidebar + topbar
      focus/        # Chat
      explore/      # Sandbox
      playbook/     # Skills
      connect/      # Integrations
      ground/       # Team memory
    api/            # Next.js route handlers
  components/
    layout/         # sidebar.tsx, topbar.tsx
    agent/          # message-bubble, streaming-cursor, explore-terminal, pr-preview
    connect/        # status-dot
    settings/       # settings-view
  lib/
    cn.ts           # clsx + tailwind-merge
    db.ts           # Prisma singleton
    env.ts          # Zod-validated env vars
    slack.ts        # Slack API client (demo fallback built in)
    notion.ts       # Notion API client (demo fallback built in)
    github.ts       # GitHub API client
    ground.ts       # Ground reader + Gemini synthesizer
    skills.ts       # Skill file parser + serializer
    agent-tools.ts  # AI SDK tool definitions (slack, notion)
  hooks/            # use-agent-stream, use-explore-job, use-connect-status
  store/            # Zustand: session
memory/
  ground.md         # Team context — auto-synthesized by cron, editable manually
skills/             # Git-tracked Markdown skill files (served by Playbook)
services/
  clarity/          # Code quality scanner
  explore-agent/    # Node.js Gemini agent that runs inside GitHub Actions
packages/
  ui/               # Design tokens, shared components
  types/            # Shared TypeScript types
```

---

## CI / Cron

- **GitHub Actions CI** (`ci.yml`) — typecheck + lint + test on every push
- **Explore Agent** (`explore-agent.yml`) — triggered by `/api/explore` POST; runs Gemini agent, opens PR if tests pass
- **Vercel Cron** — hits `/api/ground/synthesize` daily to fold fresh Slack + Notion activity into `ground.md`

---

## Known Issues

Several security and correctness issues should be resolved before opening the app to real users. See [`TODO.md`](./TODO.md) for the full list. Short version:

- Several API routes lack authentication guards (connect, explore status, playbook publish)
- CRON_SECRET bypass in the synthesize route when Clerk is not configured
- Path traversal possible in the Playbook GET route
- `skills/` directory needs `outputFileTracingIncludes` to be accessible on Vercel

None of these affect demo mode (`MERIDIAN_DEMO_MODE=1`).

---

## License

MIT
