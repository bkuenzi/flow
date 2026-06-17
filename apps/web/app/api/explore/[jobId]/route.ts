import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isDemoJobId, simulateStatus, type ExploreStatus } from '@/lib/explore-sim'
import { findExploreRun, getRun, getRunLogs, findPullRequestForRun } from '@/lib/github'

export async function GET(req: NextRequest, { params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params

  if (isDemoJobId(jobId)) {
    const description = new URL(req.url).searchParams.get('description') ?? 'a bug'
    return NextResponse.json(simulateStatus(jobId, description))
  }

  const job = await db.exploreJob.findUnique({ where: { id: jobId } })
  if (!job) {
    return NextResponse.json({ error: 'Job not found.' }, { status: 404 })
  }

  let runId = job.runId
  if (!runId) {
    const discovered = await findExploreRun(job.createdAt)
    if (discovered) {
      runId = String(discovered.id)
      await db.exploreJob.update({ where: { id: jobId }, data: { runId, status: 'running' } })
    }
  }

  if (!runId) {
    const status: ExploreStatus = { jobId, status: 'queued', logs: 'Sandbox dispatched. Waiting for a runner...' }
    return NextResponse.json(status)
  }

  const run = await getRun(runId)
  if (!run) {
    return NextResponse.json({ jobId, status: 'queued', logs: 'Locating run...' } satisfies ExploreStatus)
  }

  const logs = await getRunLogs(runId)
  const status: ExploreStatus['status'] =
    run.status !== 'completed' ? 'running' : run.conclusion === 'success' ? 'success' : 'failure'

  let prUrl = job.prUrl ?? undefined
  if (status === 'success' && !prUrl) {
    const pr = await findPullRequestForRun(run)
    if (pr) {
      prUrl = pr.url
      await db.exploreJob.update({
        where: { id: jobId },
        data: { prUrl: pr.url, prNumber: pr.number, status: 'success' },
      })
    }
  } else if (status === 'failure') {
    await db.exploreJob.update({ where: { id: jobId }, data: { status: 'failure' } }).catch(() => {})
  }

  const result: ExploreStatus = { jobId, status, logs, runUrl: run.htmlUrl }
  if (prUrl) result.prUrl = prUrl
  return NextResponse.json(result)
}
