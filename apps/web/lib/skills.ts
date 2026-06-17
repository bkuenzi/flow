import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'

export interface Skill {
  slug: string
  title: string
  description: string
  body: string
}

function skillsDir(): string {
  return join(process.cwd(), '..', '..', 'skills')
}

// Minimal frontmatter parser for `---\nkey: value\n---\nbody`.
export function parseSkill(slug: string, raw: string): Skill {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  const meta: Record<string, string> = {}
  let body = raw
  if (match) {
    body = match[2] ?? ''
    for (const line of (match[1] ?? '').split('\n')) {
      const idx = line.indexOf(':')
      if (idx === -1) continue
      const key = line.slice(0, idx).trim()
      const value = line.slice(idx + 1).trim()
      if (key) meta[key] = value
    }
  }
  return {
    slug: meta.slug ?? slug,
    title: meta.title ?? slug,
    description: meta.description ?? '',
    body: body.trim(),
  }
}

export function serializeSkill(skill: Skill): string {
  return `---\ntitle: ${skill.title}\nslug: ${skill.slug}\ndescription: ${skill.description}\n---\n\n${skill.body.trim()}\n`
}

export function listSkills(): Skill[] {
  try {
    const dir = skillsDir()
    return readdirSync(dir)
      .filter((f) => f.endsWith('.md'))
      .map((f) => parseSkill(f.replace(/\.md$/, ''), readFileSync(join(dir, f), 'utf-8')))
      .sort((a, b) => a.title.localeCompare(b.title))
  } catch {
    return []
  }
}

export function readSkill(slug: string): Skill | null {
  try {
    const raw = readFileSync(join(skillsDir(), `${slug}.md`), 'utf-8')
    return parseSkill(slug, raw)
  } catch {
    return null
  }
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function isValidSlug(slug: string): boolean {
  return SLUG_RE.test(slug)
}
