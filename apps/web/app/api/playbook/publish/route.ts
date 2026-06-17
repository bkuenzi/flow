import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { serializeSkill, isValidSlug } from '@/lib/skills'
import { getRepoFile, commitRepoFile } from '@/lib/github'
import { isDemoMode } from '@/lib/env'

const bodySchema = z.object({
  slug: z.string().min(1).max(64),
  title: z.string().min(1).max(120),
  description: z.string().max(280),
  body: z.string().min(1).max(20_000),
})

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Title, slug, and content are required.' }, { status: 400 })
  }
  const skill = parsed.data
  if (!isValidSlug(skill.slug)) {
    return NextResponse.json({ error: 'Slug must be lowercase words separated by hyphens.' }, { status: 400 })
  }

  const path = `skills/${skill.slug}.md`
  const content = serializeSkill(skill)

  if (isDemoMode) {
    return NextResponse.json({ published: true, demo: true, path })
  }

  try {
    const existing = await getRepoFile(path)
    const result = await commitRepoFile({
      path,
      content,
      message: `Playbook: publish ${skill.slug}`,
      ...(existing ? { sha: existing.sha } : {}),
    })
    return NextResponse.json({ published: true, commitUrl: result.commitUrl, path })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 502 })
  }
}
