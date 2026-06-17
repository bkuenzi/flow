import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { dispatchExploreRun } from '@/lib/github'
import { isDemoMode } from '@/lib/env'
import { newDemoJobId } from '@/lib/explore-sim'

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

const bodySchema = z.object({
  description: z.string().min(8).max(2000),
})

export async function POST(req: NextRequest) {
  let userId = 'demo-user'
  if (hasClerk) {
    const { auth } = await import('@clerk/nextjs/server')
    const { userId: clerkUserId } = await auth()
    userId = clerkUserId ?? 'demo-user'
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Describe the bug or task in a sentence or two.' }, { status: 400 })
  }
  const { description } = parsed.data

  if (isDemoMode) {
    return NextResponse.json({ jobId: newDemoJobId(), description, demo: true })
  }

  try {
    const job = await db.exploreJob.create({ data: { userId, description, status: 'pending' } })
    await dispatchExploreRun(job.id, description)
    return NextResponse.json({ jobId: job.id, description })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 502 })
  }
}
