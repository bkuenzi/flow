'use client'

import { useEffect, useState, useCallback } from 'react'

export interface Integration {
  id: 'slack' | 'notion' | 'github'
  label: string
  connected: boolean
  detail?: string
  error?: string
}

interface HealthResponse {
  checkedAt: string
  integrations: Integration[]
}

export function useConnectStatus(pollMs = 30_000) {
  const [data, setData] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/connect/health', { cache: 'no-store' })
      if (!res.ok) throw new Error('health_failed')
      setData((await res.json()) as HealthResponse)
      setError(false)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const id = setInterval(refresh, pollMs)
    return () => clearInterval(id)
  }, [refresh, pollMs])

  return { data, loading, error, refresh }
}
