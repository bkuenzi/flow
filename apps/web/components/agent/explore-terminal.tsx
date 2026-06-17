'use client'

import { useRef, useEffect } from 'react'
import { StreamingCursor } from '@/components/agent/streaming-cursor'

interface Props {
  logs: string
  live: boolean
}

export function ExploreTerminal({ logs, live }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  return (
    <div className="flex-1 overflow-y-auto rounded-lg border border-border bg-surface-dark p-4">
      <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-text-inverse">
        {logs}
        {live && <StreamingCursor isVisible />}
      </pre>
      <div ref={bottomRef} />
    </div>
  )
}
