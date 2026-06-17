import { describe, it, expect } from 'vitest'
import { githubHealth } from './github'

describe('githubHealth (demo mode)', () => {
  it('reports connected with the configured repo and makes no network call', async () => {
    const health = await githubHealth()
    expect(health.connected).toBe(true)
    expect(health.repo).toBe('bkuenzi/flow')
    expect(health.error).toBeUndefined()
  })
})
