import { env, isDemoMode } from '@/lib/env'
import { demoNotionPages } from '@/lib/demo-data'

const NOTION_API = 'https://api.notion.com/v1'
const NOTION_VERSION = '2022-06-28'

export interface NotionPage {
  id: string
  title: string
  url: string
  lastEdited: string
  excerpt?: string
}

export interface NotionHealth {
  connected: boolean
  workspace?: string
  error?: string
}

function inDemoFallback(): boolean {
  return isDemoMode || !env.NOTION_API_KEY
}

async function notionPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${NOTION_API}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.NOTION_API_KEY}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`notion_${res.status}: ${text.slice(0, 200)}`)
  }
  return (await res.json()) as T
}

interface NotionSearchResult {
  results: {
    id: string
    url: string
    last_edited_time: string
    properties?: Record<string, { title?: { plain_text: string }[] }>
  }[]
}

function extractTitle(page: NotionSearchResult['results'][number]): string {
  const props = page.properties ?? {}
  for (const value of Object.values(props)) {
    if (value.title?.length) return value.title.map((t) => t.plain_text).join('')
  }
  return 'Untitled'
}

export async function notionHealth(): Promise<NotionHealth> {
  if (inDemoFallback()) {
    return isDemoMode ? { connected: true, workspace: 'Flow (demo)' } : { connected: false }
  }
  try {
    await notionPost<NotionSearchResult>('/search', { page_size: 1 })
    return { connected: true }
  } catch (err) {
    return { connected: false, error: (err as Error).message }
  }
}

export async function notionSearch(query: string, limit = 5): Promise<NotionPage[]> {
  if (inDemoFallback()) {
    const q = query.toLowerCase()
    const matches = demoNotionPages.filter(
      (p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q)
    )
    return (matches.length ? matches : demoNotionPages).slice(0, limit)
  }
  const res = await notionPost<NotionSearchResult>('/search', {
    query,
    page_size: limit,
    filter: { property: 'object', value: 'page' },
  })
  return res.results.map((page) => ({
    id: page.id,
    title: extractTitle(page),
    url: page.url,
    lastEdited: page.last_edited_time,
  }))
}

export async function notionReadPage(pageId: string): Promise<string> {
  if (inDemoFallback()) {
    const page = demoNotionPages.find((p) => p.id === pageId) ?? demoNotionPages[0]
    return page ? `# ${page.title}\n\n${page.excerpt}` : ''
  }
  const res = await fetch(`${NOTION_API}/blocks/${pageId}/children?page_size=50`, {
    headers: {
      Authorization: `Bearer ${env.NOTION_API_KEY}`,
      'Notion-Version': NOTION_VERSION,
    },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`notion_${res.status}`)
  const json = (await res.json()) as { results: { type: string; [k: string]: unknown }[] }
  return json.results
    .map((block) => {
      const content = block[block.type] as { rich_text?: { plain_text: string }[] } | undefined
      return content?.rich_text?.map((t) => t.plain_text).join('') ?? ''
    })
    .filter(Boolean)
    .join('\n')
}
