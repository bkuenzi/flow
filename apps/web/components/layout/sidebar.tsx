'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/cn'
import { useConnectStatus } from '@/hooks/use-connect-status'

const nav = [
  {
    href: '/focus',
    label: 'Focus',
    description: 'Chat',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M3 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 2v-2H5a2 2 0 0 1-2-2V5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    href: '/explore',
    label: 'Explore',
    description: 'Sandbox',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M9 6v3l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: '/playbook',
    label: 'Playbook',
    description: 'Skills',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="3" y="2" width="9" height="14" rx="2" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M12 5h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-1" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M6 7h4M6 10h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: '/connect',
    label: 'Connect',
    description: 'Integrations',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M4 9h10M9 4v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="9" cy="9" r="2.5" fill="currentColor"/>
        <circle cx="9" cy="4" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <circle cx="9" cy="14" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <circle cx="4" cy="9" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <circle cx="14" cy="9" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
  },
  {
    href: '/ground',
    label: 'Ground',
    description: 'Memory',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <ellipse cx="9" cy="6" rx="6" ry="3" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M3 6v6c0 1.657 2.686 3 6 3s6-1.343 6-3V6" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
  },
]

function ConnectStatusDots() {
  const { data } = useConnectStatus(60_000)
  if (!data) return null
  return (
    <span className="ml-auto flex items-center gap-1" aria-hidden>
      {data.integrations.map((i) => (
        <span
          key={i.id}
          title={`${i.label}: ${i.connected ? 'connected' : 'not connected'}`}
          className={cn(
            'inline-block h-1.5 w-1.5 rounded-pill',
            i.connected ? 'bg-success' : 'bg-text-disabled'
          )}
        />
      ))}
    </span>
  )
}

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex w-56 flex-shrink-0 flex-col border-r border-border bg-surface-raised">
      {/* Wordmark */}
      <div className="flex h-14 items-center px-5 border-b border-border">
        <span className="font-brand text-lg font-semibold text-primary">Flow</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2" aria-label="Main navigation">
        <ul className="space-y-0.5" role="list">
          {nav.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded px-3 py-2.5 text-sm transition-colors duration-[var(--duration-base)]',
                    isActive
                      ? 'bg-primary-subtle text-primary font-medium'
                      : 'text-text-secondary hover:bg-surface-subtle hover:text-text-primary'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span
                    className={cn(
                      'flex-shrink-0 transition-colors',
                      isActive ? 'text-primary' : 'text-text-disabled'
                    )}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  {item.href === '/connect' && <ConnectStatusDots />}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-3">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded px-3 py-2.5 text-sm text-text-secondary transition-colors duration-[var(--duration-base)] hover:bg-surface-subtle hover:text-text-primary"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Settings
        </Link>
      </div>
    </aside>
  )
}
