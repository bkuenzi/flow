'use client'

import { useEffect } from 'react'

export default function AppError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="max-w-sm">
        <h2 className="font-brand text-lg font-semibold text-text-primary">Something didn&apos;t land</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Flow hit an unexpected snag. Try again, or move to another space.
        </p>
      </div>
      <button
        onClick={reset}
        className="rounded-pill bg-primary px-4 py-2 text-sm font-medium text-text-inverse transition-colors duration-fast hover:bg-primary-hover"
      >
        Try again
      </button>
    </div>
  )
}
