import { env, isDemoMode } from '@/lib/env'
import { demoSlackChannels } from '@/lib/demo-data'

const SLACK_API = 'https://slack.com/api'

export interface SlackMessage {
  user: string
  text: string
  ts: string
}

export interface SlackHealth {
  connected: boolean
  team?: string
  error?: string
}

function inDemoFallback(): boolean {
  return isDemoMode || !env.SLACK_BOT_TOKEN
}

async function slackGet<T>(method: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${SLACK_API}/${method}`)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${env.SLACK_BOT_TOKEN}` },
    cache: 'no-store',
  })
  const json = (await res.json()) as { ok: boolean; error?: string } & T
  if (!json.ok) throw new Error(json.error ?? 'slack_request_failed')
  return json
}

export async function slackHealth(): Promise<SlackHealth> {
  if (inDemoFallback()) {
    return isDemoMode ? { connected: true, team: 'Flow (demo)' } : { connected: false }
  }
  try {
    const res = await slackGet<{ team: string }>('auth.test', {})
    return { connected: true, team: res.team }
  } catch (err) {
    return { connected: false, error: (err as Error).message }
  }
}

async function resolveChannelId(name: string): Promise<string | null> {
  const clean = name.replace(/^#/, '')
  const res = await slackGet<{ channels: { id: string; name: string }[] }>(
    'conversations.list',
    { limit: '1000', types: 'public_channel,private_channel' }
  )
  return res.channels.find((c) => c.name === clean)?.id ?? null
}

export async function slackReadChannel(channel: string, limit = 10): Promise<SlackMessage[]> {
  if (inDemoFallback()) {
    const clean = channel.replace(/^#/, '')
    const found = demoSlackChannels.find((c) => c.name === clean) ?? demoSlackChannels[0]
    return found ? found.messages.slice(-limit).reverse() : []
  }
  const channelId = await resolveChannelId(channel)
  if (!channelId) throw new Error(`channel_not_found: ${channel}`)
  const res = await slackGet<{ messages: { user?: string; text?: string; ts: string }[] }>(
    'conversations.history',
    { channel: channelId, limit: String(limit) }
  )
  return res.messages.map((m) => ({ user: m.user ?? 'unknown', text: m.text ?? '', ts: m.ts }))
}

export async function slackSearch(query: string, limit = 10): Promise<SlackMessage[]> {
  if (inDemoFallback()) {
    const q = query.toLowerCase()
    return demoSlackChannels
      .flatMap((c) => c.messages)
      .filter((m) => m.text.toLowerCase().includes(q))
      .slice(0, limit)
  }
  const res = await slackGet<{ messages: { matches: { username?: string; text?: string; ts: string }[] } }>(
    'search.messages',
    { query, count: String(limit) }
  )
  return res.messages.matches.map((m) => ({ user: m.username ?? 'unknown', text: m.text ?? '', ts: m.ts }))
}
