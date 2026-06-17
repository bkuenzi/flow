import { describe, it, expect, vi, afterEach } from 'vitest'
import { newDemoJobId, isDemoJobId, simulateStatus } from './explore-sim'

afterEach(() => {
  vi.useRealTimers()
})

describe('demo job ids', () => {
  it('newDemoJobId is recognized by isDemoJobId', () => {
    expect(isDemoJobId(newDemoJobId())).toBe(true)
  })

  it('rejects real (cuid-like) ids', () => {
    expect(isDemoJobId('ckxyz123')).toBe(false)
  })
})

describe('simulateStatus', () => {
  it('starts queued immediately after creation', () => {
    vi.useFakeTimers()
    vi.setSystemTime(1_000_000)
    const jobId = `demo-${Date.now()}`
    const status = simulateStatus(jobId, 'fix the streaks bug')
    expect(status.status).toBe('queued')
    expect(status.logs).toContain('fix the streaks bug')
    expect(status.prUrl).toBeUndefined()
  })

  it('is running partway through', () => {
    vi.useFakeTimers()
    vi.setSystemTime(0)
    const jobId = `demo-0`
    vi.setSystemTime(5000)
    const status = simulateStatus(jobId, 'task')
    expect(status.status).toBe('running')
  })

  it('completes with a PR url after the full timeline', () => {
    vi.useFakeTimers()
    const jobId = `demo-0`
    vi.setSystemTime(20_000)
    const status = simulateStatus(jobId, 'task')
    expect(status.status).toBe('success')
    expect(status.prUrl).toMatch(/github\.com/)
  })
})
