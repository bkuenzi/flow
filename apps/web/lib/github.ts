import { env, isDemoMode } from '@/lib/env'

const GITHUB_API = 'https://api.github.com'

function repoPath(): string {
  return `${env.GITHUB_OWNER}/${env.GITHUB_REPO}`
}

async function githubFetch(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${GITHUB_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...init.headers,
    },
    cache: 'no-store',
  })
}

export interface GitHubHealth {
  connected: boolean
  repo?: string
  error?: string
}

export async function githubHealth(): Promise<GitHubHealth> {
  if (isDemoMode) return { connected: true, repo: repoPath() }
  try {
    const res = await githubFetch(`/repos/${repoPath()}`)
    if (!res.ok) throw new Error(`github_${res.status}`)
    return { connected: true, repo: repoPath() }
  } catch (err) {
    return { connected: false, error: (err as Error).message }
  }
}

const EXPLORE_WORKFLOW = 'explore-agent.yml'

export async function dispatchExploreRun(jobId: string, description: string, ref = 'main'): Promise<void> {
  const res = await githubFetch(
    `/repos/${repoPath()}/actions/workflows/${EXPLORE_WORKFLOW}/dispatches`,
    {
      method: 'POST',
      body: JSON.stringify({
        ref,
        inputs: { job_id: jobId, repo: repoPath(), issue_description: description },
      }),
    }
  )
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`dispatch_failed_${res.status}: ${text.slice(0, 200)}`)
  }
}

export interface WorkflowRun {
  id: number
  status: string // queued | in_progress | completed
  conclusion: string | null // success | failure | null
  htmlUrl: string
  createdAt: string
}

// workflow_dispatch does not return a run id, so find the newest run of the
// explore workflow created at or after the dispatch time.
export async function findExploreRun(since: Date): Promise<WorkflowRun | null> {
  const res = await githubFetch(
    `/repos/${repoPath()}/actions/workflows/${EXPLORE_WORKFLOW}/runs?per_page=10&event=workflow_dispatch`
  )
  if (!res.ok) return null
  const json = (await res.json()) as {
    workflow_runs: { id: number; status: string; conclusion: string | null; html_url: string; created_at: string }[]
  }
  const match = json.workflow_runs
    .filter((r) => new Date(r.created_at).getTime() >= since.getTime() - 60_000)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
  if (!match) return null
  return {
    id: match.id,
    status: match.status,
    conclusion: match.conclusion,
    htmlUrl: match.html_url,
    createdAt: match.created_at,
  }
}

export async function getRun(runId: string): Promise<WorkflowRun | null> {
  const res = await githubFetch(`/repos/${repoPath()}/actions/runs/${runId}`)
  if (!res.ok) return null
  const r = (await res.json()) as {
    id: number
    status: string
    conclusion: string | null
    html_url: string
    created_at: string
  }
  return { id: r.id, status: r.status, conclusion: r.conclusion, htmlUrl: r.html_url, createdAt: r.created_at }
}

export async function getRunLogs(runId: string): Promise<string> {
  const jobsRes = await githubFetch(`/repos/${repoPath()}/actions/runs/${runId}/jobs`)
  if (!jobsRes.ok) return ''
  const jobs = (await jobsRes.json()) as { jobs: { id: number; name: string }[] }
  const chunks = await Promise.all(
    jobs.jobs.map(async (job) => {
      const logRes = await githubFetch(`/repos/${repoPath()}/actions/jobs/${job.id}/logs`)
      if (!logRes.ok) return null
      return `=== ${job.name} ===\n${await logRes.text()}`
    }),
  )
  return chunks.filter(Boolean).join('\n\n')
}

export interface PullRequestRef {
  number: number
  url: string
}

export async function findPullRequestForRun(run: WorkflowRun): Promise<PullRequestRef | null> {
  // The explore agent opens a PR from a branch named flow/explore-<jobId>;
  // match by branch prefix among recent open PRs.
  const res = await githubFetch(`/repos/${repoPath()}/pulls?state=all&per_page=20&sort=created&direction=desc`)
  if (!res.ok) return null
  const prs = (await res.json()) as { number: number; html_url: string; head: { ref: string }; created_at: string }[]
  const match = prs.find(
    (pr) =>
      pr.head.ref.startsWith('flow/explore-') &&
      new Date(pr.created_at).getTime() >= new Date(run.createdAt).getTime() - 60_000
  )
  return match ? { number: match.number, url: match.html_url } : null
}

export interface RepoFile {
  path: string
  content: string
  sha: string
}

export async function getRepoFile(path: string, ref = 'main'): Promise<RepoFile | null> {
  const res = await githubFetch(`/repos/${repoPath()}/contents/${path}?ref=${encodeURIComponent(ref)}`)
  if (!res.ok) return null
  const json = (await res.json()) as { content: string; sha: string; path: string }
  return { path: json.path, content: Buffer.from(json.content, 'base64').toString('utf-8'), sha: json.sha }
}

export async function commitRepoFile(args: {
  path: string
  content: string
  message: string
  branch?: string
  sha?: string
}): Promise<{ commitUrl: string }> {
  const res = await githubFetch(`/repos/${repoPath()}/contents/${args.path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message: args.message,
      content: Buffer.from(args.content, 'utf-8').toString('base64'),
      branch: args.branch ?? 'main',
      sha: args.sha,
    }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`commit_failed_${res.status}: ${text.slice(0, 200)}`)
  }
  const json = (await res.json()) as { commit: { html_url: string } }
  return { commitUrl: json.commit.html_url }
}
