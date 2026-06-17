// Time-based simulation of an Explore sandbox run, so the screen is fully
// demoable without live GitHub Actions. A demo job id encodes its start time
// (demo-<startMs>), making status purely a function of elapsed time — no DB.

export interface ExploreStatus {
  jobId: string
  status: 'queued' | 'running' | 'success' | 'failure'
  logs: string
  prUrl?: string
  runUrl?: string
}

const STEPS: { atMs: number; line: string }[] = [
  { atMs: 0, line: 'Flow sandbox queued.' },
  { atMs: 1200, line: 'Cloning bkuenzi/flow@main...' },
  { atMs: 2600, line: 'pnpm install --frozen-lockfile' },
  { atMs: 4200, line: 'Flow is thinking — locating the failing module...' },
  { atMs: 6000, line: 'Found candidate in apps/web/lib. Drafting a fix.' },
  { atMs: 7800, line: 'Applied patch. Running pnpm test...' },
  { atMs: 9600, line: 'Tests passed (12/12). Opening pull request.' },
  { atMs: 11000, line: 'Pull request opened: #42' },
]

const TOTAL_MS = 11500

export function newDemoJobId(): string {
  return `demo-${Date.now()}`
}

export function isDemoJobId(jobId: string): boolean {
  return jobId.startsWith('demo-')
}

export function simulateStatus(jobId: string, description: string): ExploreStatus {
  const startMs = Number(jobId.slice('demo-'.length))
  const elapsed = Date.now() - (Number.isFinite(startMs) ? startMs : Date.now())

  const visible = STEPS.filter((s) => elapsed >= s.atMs)
  const header = `$ flow explore "${description}"`
  const logs = [header, ...visible.map((s) => `[${fmt(s.atMs)}] ${s.line}`)].join('\n')

  if (elapsed >= TOTAL_MS) {
    return {
      jobId,
      status: 'success',
      logs,
      prUrl: 'https://github.com/bkuenzi/flow/pull/42',
      runUrl: 'https://github.com/bkuenzi/flow/actions',
    }
  }
  return { jobId, status: elapsed < 1200 ? 'queued' : 'running', logs }
}

function fmt(ms: number): string {
  const s = Math.floor(ms / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
