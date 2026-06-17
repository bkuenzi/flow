import { describe, it, expect } from 'vitest'
import { notionHealth, notionSearch, notionReadPage } from './notion'

describe('notionHealth (demo mode)', () => {
  it('reports connected with the demo workspace', async () => {
    const health = await notionHealth()
    expect(health.connected).toBe(true)
    expect(health.workspace).toBe('Flow (demo)')
  })
})

describe('notionSearch (demo mode)', () => {
  it('filters pages by title or excerpt', async () => {
    const pages = await notionSearch('runbook')
    expect(pages).toHaveLength(1)
    expect(pages[0]!.title).toContain('On-Call')
  })

  it('returns all pages when nothing matches', async () => {
    const pages = await notionSearch('zzz-no-match')
    expect(pages).toHaveLength(3)
  })
})

describe('notionReadPage (demo mode)', () => {
  it('returns titled markdown for a known page', async () => {
    const content = await notionReadPage('notion-runbook-oncall')
    expect(content).toContain('# Engineering > Runbooks > On-Call')
    expect(content).toContain('rotation')
  })

  it('falls back to the first page for an unknown id', async () => {
    const content = await notionReadPage('does-not-exist')
    expect(content).toContain('On-Call')
  })
})
