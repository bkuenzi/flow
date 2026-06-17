import { NextRequest, NextResponse } from 'next/server'
import { notionSearch, notionReadPage } from '@/lib/notion'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const query = searchParams.get('q')
  const pageId = searchParams.get('pageId')

  try {
    if (pageId) {
      return NextResponse.json({ content: await notionReadPage(pageId) })
    }
    if (query) {
      return NextResponse.json({ pages: await notionSearch(query) })
    }
    return NextResponse.json({ error: 'Provide a q or pageId parameter.' }, { status: 400 })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 502 })
  }
}
