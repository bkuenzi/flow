import { NextResponse } from 'next/server'
import { slackHealth } from '@/lib/slack'
import { notionHealth } from '@/lib/notion'
import { githubHealth } from '@/lib/github'

export async function GET() {
  const checkedAt = new Date().toISOString()
  const [slack, notion, github] = await Promise.all([slackHealth(), notionHealth(), githubHealth()])

  return NextResponse.json({
    checkedAt,
    integrations: [
      { id: 'slack', label: 'Slack', connected: slack.connected, detail: slack.team, error: slack.error },
      { id: 'notion', label: 'Notion', connected: notion.connected, detail: notion.workspace, error: notion.error },
      { id: 'github', label: 'GitHub', connected: github.connected, detail: github.repo, error: github.error },
    ],
  })
}
