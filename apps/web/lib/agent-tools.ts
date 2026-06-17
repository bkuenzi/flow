import { tool } from 'ai'
import { z } from 'zod'
import { slackReadChannel, slackSearch } from '@/lib/slack'
import { notionSearch, notionReadPage } from '@/lib/notion'

export const agentTools = {
  slack_read_channel: tool({
    description:
      'Read the most recent messages from a Slack channel. Use this when asked to summarize or look up recent team discussion.',
    parameters: z.object({
      channel: z.string().describe('Channel name, e.g. "product-eng" (with or without #)'),
      limit: z.number().int().min(1).max(50).optional().describe('How many recent messages to fetch'),
    }),
    execute: async ({ channel, limit }) => {
      const messages = await slackReadChannel(channel, limit ?? 10)
      return { channel, messages }
    },
  }),

  slack_search: tool({
    description: 'Search across Slack messages for a keyword or phrase.',
    parameters: z.object({
      query: z.string().describe('The search query'),
    }),
    execute: async ({ query }) => {
      const messages = await slackSearch(query)
      return { query, messages }
    },
  }),

  notion_search: tool({
    description: 'Search Notion pages by keyword. Returns matching page titles and links.',
    parameters: z.object({
      query: z.string().describe('The search query'),
    }),
    execute: async ({ query }) => {
      const pages = await notionSearch(query)
      return { query, pages }
    },
  }),

  notion_read_page: tool({
    description: 'Read the text content of a Notion page by its page id.',
    parameters: z.object({
      pageId: z.string().describe('The Notion page id, from notion_search results'),
    }),
    execute: async ({ pageId }) => {
      const content = await notionReadPage(pageId)
      return { pageId, content }
    },
  }),
}
