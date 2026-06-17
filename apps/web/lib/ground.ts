import { readFileSync } from 'fs'
import { join } from 'path'
import { generateText } from 'ai'
import { google } from '@ai-sdk/google'
import { slackReadChannel } from '@/lib/slack'
import { notionSearch } from '@/lib/notion'

const GROUND_REL = join('..', '..', 'memory', 'ground.md')
export const GROUND_REPO_PATH = 'memory/ground.md'

export function readGround(): string {
  try {
    return readFileSync(join(process.cwd(), GROUND_REL), 'utf-8')
  } catch {
    return ''
  }
}

// Pull recent team activity and ask Gemini to fold it into the existing
// ground.md, preserving structure. Returns the updated markdown.
export async function synthesizeGround(): Promise<string> {
  const current = readGround()

  const [productMsgs, releaseMsgs, notionPages] = await Promise.all([
    slackReadChannel('product-eng', 8).catch(() => []),
    slackReadChannel('releases', 5).catch(() => []),
    notionSearch('runbook process', 5).catch(() => []),
  ])

  const activity = [
    '## Recent Slack — #product-eng',
    ...productMsgs.map((m) => `- ${m.user}: ${m.text}`),
    '',
    '## Recent Slack — #releases',
    ...releaseMsgs.map((m) => `- ${m.user}: ${m.text}`),
    '',
    '## Notion pages',
    ...notionPages.map((p) => `- ${p.title}: ${p.excerpt ?? ''}`),
  ].join('\n')

  const { text } = await generateText({
    model: google('gemini-2.5-flash'),
    system:
      'You maintain Flow\'s ground.md — the synthesized context for your engineering team. ' +
      'Fold new activity into the existing document. Keep the section structure and headings. ' +
      'Be calm and direct. No exclamation marks. Update the "Last synthesized" line to today.',
    prompt: `Current ground.md:\n\n${current}\n\n---\n\nNew activity to fold in:\n\n${activity}\n\nReturn the complete updated ground.md.`,
  })

  return text.trim() + '\n'
}
