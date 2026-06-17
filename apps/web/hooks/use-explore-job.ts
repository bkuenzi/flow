'use client'

import { useState, useCallback, useRef, useEffect } from 'react'

export interface ExploreJobState {
  jobId: string
  status: 'queued' | 'running' | 'success' | 'failure'
  logs: string
  prUrl?: string
  runUrl?: string
}

export function useExploreJob() {
  const [job, setJob] = useState<ExploreJobState | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const descriptionRef = useRef('')
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  const poll = useCallback(
    async (jobId: string) => {
      const url = `/api/explore/${jobId}?description=${encodeURIComponent(descriptionRef.current)}`
      try {
        const res = await fetch(url, { cache: 'no-store' })
        if (!res.ok) throw new Error('status_failed')
        const next = (await res.json()) as ExploreJobState
        setJob(next)
        if (next.status === 'success' || next.status === 'failure') stopPolling()
      } catch {
        setError("Something didn't land — the sandbox stopped reporting.")
        stopPolling()
      }
    },
    [stopPolling]
  )

  const start = useCallback(
    async (description: string) => {
      setError(null)
      setSubmitting(true)
      descriptionRef.current = description
      stopPolling()
      try {
        const res = await fetch('/api/explore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description }),
        })
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string }
          throw new Error(body.error ?? 'Could not start the sandbox.')
        }
        const { jobId } = (await res.json()) as { jobId: string }
        setJob({ jobId, status: 'queued', logs: 'Sandbox queued...' })
        await poll(jobId)
        pollRef.current = setInterval(() => poll(jobId), 1500)
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setSubmitting(false)
      }
    },
    [poll, stopPolling]
  )

  useEffect(() => stopPolling, [stopPolling])

  return { job, submitting, error, start }
}
