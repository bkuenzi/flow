'use client'

import { useState } from 'react'
import { useExploreJob } from '@/hooks/use-explore-job'
import { ExploreTerminal } from '@/components/agent/explore-terminal'
import { PrPreview } from '@/components/agent/pr-preview'
import { cn } from '@/lib/cn'

const EXAMPLES = [
  'The streaks counter resets to zero after midnight in the user’s local timezone.',
  'Add input validation to the explore job description endpoint.',
  'Fix the contrast ratio on the disabled button text to meet WCAG 2.2 AA.',
]

export default function ExplorePage() {
  const [description, setDescription] = useState('')
  const { job, submitting, error, start } = useExploreJob()

  const running = job?.status === 'queued' || job?.status === 'running'

  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-6">
        <h1 className="font-brand text-2xl font-semibold text-text-primary">Explore</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Describe a bug. Watch Flow fix it, run tests, and open a PR — live.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (description.trim().length >= 8) start(description.trim())
        }}
        className="mb-4"
      >
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe a bug or task for the sandbox..."
          rows={2}
          disabled={submitting || running}
          className="w-full resize-none rounded-lg border border-border bg-surface-raised px-3 py-2 text-sm font-body text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                disabled={submitting || running}
                onClick={() => setDescription(ex)}
                className="rounded-pill border border-border bg-surface-raised px-3 py-1 text-xs text-text-secondary transition-colors duration-fast hover:text-text-primary disabled:opacity-50"
              >
                {ex.length > 40 ? `${ex.slice(0, 40)}…` : ex}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={submitting || running || description.trim().length < 8}
            className="rounded-pill bg-primary px-4 py-2 text-sm font-medium text-text-inverse transition-colors duration-fast hover:bg-primary-hover disabled:opacity-50"
          >
            {running ? 'Running...' : submitting ? 'Starting...' : 'Run sandbox'}
          </button>
        </div>
      </form>

      {error && <p className="mb-3 text-sm text-error">{error}</p>}

      {job ? (
        <>
          <div className="mb-3 flex items-center gap-2 text-sm">
            <StatusBadge status={job.status} />
          </div>
          <ExploreTerminal logs={job.logs} live={running} />
          {job.status === 'success' && job.prUrl && (
            <div className="mt-4">
              <PrPreview prUrl={job.prUrl} />
            </div>
          )}
          {job.status === 'failure' && (
            <p className="mt-4 text-sm text-text-secondary">
              The sandbox couldn&apos;t land a passing fix. No PR was opened.
            </p>
          )}
        </>
      ) : (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-border bg-surface-raised">
          <p className="text-sm text-text-secondary">Describe a task above to start a sandbox run.</p>
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: 'queued' | 'running' | 'success' | 'failure' }) {
  const map = {
    queued: { label: 'Queued', cls: 'bg-surface-subtle text-text-secondary' },
    running: { label: 'Running', cls: 'bg-sky-subtle text-sky' },
    success: { label: 'Success', cls: 'bg-success-subtle text-success' },
    failure: { label: 'Failed', cls: 'bg-error-subtle text-error' },
  }[status]
  return (
    <span className={cn('rounded-pill px-2.5 py-1 text-xs font-medium', map.cls)}>{map.label}</span>
  )
}
