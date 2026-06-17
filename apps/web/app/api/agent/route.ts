import { google } from '@ai-sdk/google'
import { streamText } from 'ai'
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { agentTools } from '@/lib/agent-tools'

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

const bodySchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
      id: z.string().optional(),
    })
  ),
  sessionId: z.string().nullable().optional(),
})

export async function POST(req: NextRequest) {
  let userId = 'demo-user'
  if (hasClerk) {
    const { auth } = await import('@clerk/nextjs/server')
    const { userId: clerkUserId } = await auth()
    userId = clerkUserId ?? 'demo-user'
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return new Response('Bad request', { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return new Response('Bad request', { status: 400 })
  }

  const { messages, sessionId } = parsed.data

  const result = streamText({
    model: google('gemini-2.5-flash', { useSearchGrounding: true }),
    messages,
    tools: agentTools,
    maxSteps: 5,
    onError: (event) => {
      console.error('[agent] streamText error:', JSON.stringify(event.error))
    },
    onFinish: async ({ text }) => {
      if (!sessionId) return
      try {
        await db.session.upsert({
          where: { id: sessionId },
          update: {},
          create: { id: sessionId, userId },
        })
        const lastUser = [...messages].reverse().find((m) => m.role === 'user')
        if (lastUser) {
          await db.message.create({
            data: { sessionId, role: 'user', content: lastUser.content },
          })
        }
        await db.message.create({
          data: { sessionId, role: 'assistant', content: text },
        })
      } catch {
        // DB persistence is best-effort — never let it break the stream
      }
    },
  })

  return result.toDataStreamResponse({
    getErrorMessage: (error) => {
      const msg = error instanceof Error ? error.message : JSON.stringify(error)
      console.error('[agent] toDataStreamResponse error:', msg)
      return msg
    },
  })
}
