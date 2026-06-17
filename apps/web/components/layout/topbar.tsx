'use client'

import { usePathname } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

const titles: Record<string, { title: string; subtitle: string }> = {
  '/focus':    { title: 'Focus',    subtitle: 'AI chat workspace' },
  '/explore':  { title: 'Explore',  subtitle: 'Autonomous sandbox' },
  '/playbook': { title: 'Playbook', subtitle: 'Skill library' },
  '/connect':  { title: 'Connect',  subtitle: 'Integrations' },
  '/ground':   { title: 'Ground',   subtitle: 'Team context' },
  '/settings': { title: 'Settings', subtitle: '' },
}

export function Topbar() {
  const pathname = usePathname()
  const match = Object.entries(titles).find(([key]) => pathname.startsWith(key))
  const info = match?.[1] ?? { title: 'Flow', subtitle: '' }

  return (
    <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-border bg-surface-raised px-6">
      <div className="flex items-baseline gap-2">
        <h1 className="font-brand text-base font-semibold text-text-primary">{info.title}</h1>
        {info.subtitle && (
          <span className="text-xs text-text-secondary">{info.subtitle}</span>
        )}
      </div>
      <div className="flex items-center gap-3">
        <ClarityBadge />
        {hasClerk && <UserButton afterSignOutUrl="/" />}
      </div>
    </header>
  )
}

function ClarityBadge() {
  return (
    <div className="flex items-center gap-1.5 rounded-pill bg-success-subtle px-2.5 py-1 text-xs font-medium text-success">
      <span className="h-1.5 w-1.5 rounded-full bg-success" />
      Clean
    </div>
  )
}
