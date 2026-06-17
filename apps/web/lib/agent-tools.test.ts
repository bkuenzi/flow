import { describe, it, expect } from 'vitest'
import { agentTools } from './agent-tools'

const opts = { toolCallId: 'test', messages: [] }

describe('agentTools demo execution', () => {
  it('slack_read_channel wraps demo messages', async () => {
    const exec = agentTools.slack_read_channel.execute
    expect(exec).toBeDefined()
    const result = await exec!({ channel: 'product-eng', limit: 10 }, opts)
    expect(result.channel).toBe('product-eng')
    expect(result.messages).toHaveLength(5)
  })

  it('slack_search wraps demo matches', async () => {
    const exec = agentTools.slack_search.execute
    expect(exec).toBeDefined()
    const result = await exec!({ query: 'redis' }, opts)
    expect(result.query).toBe('redis')
    expect(result.messages).toHaveLength(1)
  })

  it('notion_search wraps demo pages', async () => {
    const exec = agentTools.notion_search.execute
    expect(exec).toBeDefined()
    const result = await exec!({ query: 'runbook' }, opts)
    expect(result.query).toBe('runbook')
    expect(result.pages).toHaveLength(1)
  })

  it('notion_read_page wraps demo content', async () => {
    const exec = agentTools.notion_read_page.execute
    expect(exec).toBeDefined()
    const result = await exec!({ pageId: 'notion-runbook-oncall' }, opts)
    expect(result.pageId).toBe('notion-runbook-oncall')
    expect(result.content).toContain('On-Call')
  })
})
