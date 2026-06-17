import { NextRequest, NextResponse } from 'next/server'
import { slackReadChannel, slackSearch } from '@/lib/slack'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const channel = searchParams.get('channel')
  const query = searchParams.get('q')
  const limit = Number(searchParams.get('limit') ?? '10')

  try {
    if (query) {
      return NextResponse.json({ messages: await slackSearch(query, limit) })
    }
    if (channel) {
      return NextResponse.json({ messages: await slackReadChannel(channel, limit) })
    }
    return NextResponse.json({ error: 'Provide a channel or q parameter.' }, { status: 400 })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 502 })
  }
}
