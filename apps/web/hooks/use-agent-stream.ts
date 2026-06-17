'use client'

import { useChat } from 'ai/react'
import { useEffect } from 'react'
import { useSessionStore } from '@/store/session'

export function useAgentStream() {
  const { sessionId, setSessionId } = useSessionStore()

  useEffect(() => {
    if (!sessionId) {
      setSessionId(crypto.randomUUID())
    }
  }, [sessionId, setSessionId])

  return useChat({
    api: '/api/agent',
    body: { sessionId },
  })
}
