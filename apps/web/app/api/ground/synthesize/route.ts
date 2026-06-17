import { NextRequest, NextResponse } from 'next/server'
import { env, isDemoMode } from '@/lib/env'
import { synthesizeGround, GROUND_REPO_PATH } from '@/lib/ground'
import { getRepoFile, commitRepoFile } from '@/lib/github'

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

// Triggered by Vercel Cron (GET with the CRON_SECRET bearer) or by an
// authenticated user from the UI.
async function authorize(req: NextRequest): Promise<boolean> {
  if (env.CRON_SECRET) {
    const header = req.headers.get('authorization')
    if (header === `Bearer ${env.CRON_SECRET}`) return true
  }
  if (!hasClerk) return true // no auth configured — allow all (demo/open mode)
  const { auth } = await import('@clerk/nextjs/server')
  const { userId } = await auth()
  return Boolean(userId)
}

export async function GET(req: NextRequest) {
  if (!(await authorize(req))) return new NextResponse('Unauthorized', { status: 401 })

  try {
    const content = await synthesizeGround()

    if (isDemoMode) {
      return NextResponse.json({ synthesized: true, demo: true, preview: content.slice(0, 400) })
    }

    const existing = await getRepoFile(GROUND_REPO_PATH)
    const result = await commitRepoFile({
      path: GROUND_REPO_PATH,
      content,
      message: 'Ground: daily synthesis',
      ...(existing ? { sha: existing.sha } : {}),
    })
    return NextResponse.json({ synthesized: true, commitUrl: result.commitUrl })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 502 })
  }
}
