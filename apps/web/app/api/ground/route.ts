import { NextResponse } from 'next/server'
import { readGround } from '@/lib/ground'

export async function GET() {
  return NextResponse.json({ content: readGround() })
}
