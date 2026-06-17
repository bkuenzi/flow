# Flow — Active TODO

> Updated: 2026-05-27 · Status: **MVP complete + code review findings added**
> Branch: `claude/mvp-build-testing-HpncO`

---

## 🔴 Security — Fix before real user traffic

- [ ] **[S1] CRON_SECRET bypass** — `app/api/ground/synthesize/route.ts:11`
      Add `return false` immediately when `CRON_SECRET` is set but the bearer token doesn't match.
      Currently falls through to `!hasClerk → return true` — any caller gets in.

- [ ] **[S2] Path traversal via `readSkill` GET** — `app/api/playbook/route.ts:7`
      Add `if (slug && !isValidSlug(slug)) return 400` before calling `readSkill(slug)`.
      `GET /api/playbook?slug=../../CLAUDE.md` reads arbitrary `.md` files today.

- [ ] **[S3] Zero auth on Playbook publish** — `app/api/playbook/publish/route.ts`
      Add `hasClerk` / `userId` guard identical to the explore POST route.
      Anyone can `POST /api/playbook/publish` and commit to the repo with zero credentials.

- [ ] **[S4] IDOR on explore job status** — `app/api/explore/[jobId]/route.ts`
      Add auth check + `job.userId === currentUserId` ownership assertion.
      Any caller who knows a `jobId` gets full logs, run URL, and PR URL.

- [ ] **[S5] No auth on workspace data routes** — `app/api/connect/slack/route.ts` + `connect/notion/route.ts`
      Add `hasClerk` guard to both handlers.
      Real Slack messages and Notion page content are publicly readable today.

- [ ] **[S6] Frontmatter injection via description** — `lib/skills.ts:39` `serializeSkill`
      Strip `\n` and `\r` from `title`, `slug`, and `description` before interpolating into frontmatter.
      A description with embedded newlines injects extra YAML keys; `parseSkill` last-write-wins returns corrupted metadata.

---

## 🟡 Correctness — Fix before marketing as production-ready

- [ ] **[C1] `findExploreRun` race condition** — `lib/github.ts:77`
      Two jobs dispatched within 60s both claim the same GitHub Actions `runId`.
      Options: use DB unique constraint on `runId` with try/catch upsert, or scope match to the specific `jobId` via workflow inputs.

- [ ] **[C2] `skills/` dir not bundled by Vercel** — `lib/skills.ts:12`
      `skillsDir()` resolves to `../../skills` from `process.cwd()` — not included in Lambda bundle.
      Fix: add `outputFileTracingIncludes: { '**': ['../../skills/**'] }` in `next.config.ts`,
      or switch Playbook reads to GitHub API calls (already used for publish).

---

## 🟢 Efficiency — Quick wins

- [ ] **[E1] Cache `resolveChannelId`** — `lib/slack.ts:48`
      Full 1,000-channel `conversations.list` fetch on every `slackReadChannel` call.
      Add a module-level `Map<string, string>` with 5-minute TTL.

- [ ] **[E2] Parallelize `getRunLogs`** — `lib/github.ts:107`
      Sequential `for...of` + `await` for job log fetches.
      Replace with `Promise.all(jobs.jobs.map(...))`.

---

## Now — Verify on a real deploy

- [x] Local `next build` passes in demo mode with dummy keys (19 routes)
- [ ] Set env vars in Vercel (see `apps/web/.env.example`)
- [ ] Live smoke test: Focus tools, Connect health, Explore run, Playbook publish
      (Clerk gates every route, so authed click-through needs a real session — not testable locally)
- [ ] Optional: flip `MERIDIAN_DEMO_MODE=1` for a credential-free demo

---

## Done ✅

### Days 1–2 (foundation, chat, memory)
- [x] Monorepo, design tokens, App Router shell, Prisma, CI, ground.md, starter skills
- [x] `POST /api/agent` streaming Gemini, ground context, Focus chat, Ground viewer, DB persistence

### Day 3 — Connect (Slack + Notion)
- [x] `lib/slack.ts`, `lib/notion.ts`, `lib/github.ts` service clients (live + demo fallback)
- [x] `app/api/connect/slack`, `connect/notion`, `connect/health` routes
- [x] Agent tools: `slack_read_channel`, `slack_search`, `notion_search`, `notion_read_page`
- [x] Connect dashboard with health cards + tool chips
- [x] Sidebar status indicators (live dots per integration)

### Day 4 — Explore (sandbox part 1)
- [x] `POST /api/explore` triggers `workflow_dispatch` (or simulates in demo mode)
- [x] `GET /api/explore/[jobId]` status + logs (run discovery, PR detection)
- [x] Explore page: submission form, example tasks, live terminal
- [x] `components/agent/explore-terminal.tsx`
- [x] `services/explore-agent/index.js` self-contained Gemini agent loop

### Day 5 — Explore PR + Playbook
- [x] Test gate in `explore-agent.yml` — PR opened only when typecheck/lint/test pass
- [x] `components/agent/pr-preview.tsx`
- [x] `lib/skills.ts` + `GET /api/playbook` (list/read from `skills/*.md`)
- [x] `POST /api/playbook/publish` — commits skill via GitHub API
- [x] Playbook page: skill list + editor + Publish

### Day 6 — Clarity + polish
- [x] Fixed Clarity scanner path bug; `services/clarity/src/reporter.ts` formatted report
- [x] `pnpm clarity:scan` passes with zero violations
- [x] Loading skeletons + empty states (Connect, Playbook, Explore)
- [x] `app/(app)/error.tsx` error boundary with Flow-toned copy
- [x] Moved stray hex from tailwind config to a CSS variable
- [x] Vercel Cron → `/api/ground/synthesize` for daily ground synthesis

### Day 7 — demo prep
- [x] Seeded demo fixtures (`lib/demo-data.ts`) for Slack + Notion
- [x] `MERIDIAN_DEMO_MODE` toggle across Connect, Focus tools, Explore
- [x] `DEMO_SCRIPT.md` with 30-minute walkthrough

### Tests
- [x] Vitest set up; 13 unit tests (skills parsing, explore simulation, clarity reporter)
- [x] `pnpm test` wired into Turbo and CI

### Polish pass (2026-05-26)
- [x] Built out the Settings page (account, workspace/demo mode, integrations, Ground re-synthesize)
- [x] Extracted shared `StatusDot` component (Connect + Settings) to remove duplication
- [x] Hardened tests: 29 total (added slack/notion/github/agent-tools demo-mode coverage)
- [x] Robustness: `GET /api/ground` and the agent route now reuse the graceful `readGround()`
