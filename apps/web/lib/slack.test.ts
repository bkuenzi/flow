import { describe, it, expect } from 'vitest'
import { slackHealth, slackReadChannel, slackSearch } from './slack'

describe('slackHealth (demo mode)', () => {
  it('reports connected with the demo team', async () => {
    const health = await slackHealth()
    expect(health.connected).toBe(true)
    expect(health.team).toBe('Flow (demo)')
  })
})

describe('slackReadChannel (demo mode)', () => {
  it('returns the channel messages most-recent first', async () => {
    const messages = await slackReadChannel('product-eng')
    expect(messages).toHaveLength(5)
    expect(messages[0]!.text).toContain('release freeze')
    expect(messages[0]!.user).toBe('Marcus')
  })

  it('respects the limit', async () => {
    const messages = await slackReadChannel('product-eng', 2)
    expect(messages).toHaveLength(2)
  })

  it('falls back to the first channel for an unknown name', async () => {
    const fallback = await slackReadChannel('does-not-exist')
    const first = await slackReadChannel('product-eng')
    expect(fallback).toEqual(first)
  })
})

describe('slackSearch (demo mode)', () => {
  it('matches across channels case-insensitively', async () => {
    const lower = await slackSearch('redis')
    const upper = await slackSearch('REDIS')
    expect(lower).toHaveLength(1)
    expect(lower[0]!.text).toContain('Redis')
    expect(upper).toEqual(lower)
  })

  it('returns nothing when there is no match', async () => {
    expect(await slackSearch('zzz-no-match')).toEqual([])
  })
})
