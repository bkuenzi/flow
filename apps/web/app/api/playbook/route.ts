import { NextRequest, NextResponse } from 'next/server'
import { listSkills, readSkill } from '@/lib/skills'

export async function GET(req: NextRequest) {
  const slug = new URL(req.url).searchParams.get('slug')
  if (slug) {
    const skill = readSkill(slug)
    if (!skill) return NextResponse.json({ error: 'Skill not found.' }, { status: 404 })
    return NextResponse.json({ skill })
  }
  return NextResponse.json({ skills: listSkills() })
}
