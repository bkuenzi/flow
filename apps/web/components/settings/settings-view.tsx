'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useUser } from '@clerk/nextjs'
import { useConnectStatus } from '@/hooks/use-connect-status'

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
import { StatusDot } from '@/components/connect/status-dot'

type SyncState =
  | { kind: 'idle' }
  | { kind: 'pending' }
  | { kind: 'done'; preview?: string }
  | { kind: 'error' }

export function SettingsView({ demoMode }: { demoMode: boolean }) {
  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-6">
      <div>
        <h1 className="font-brand text-2xl font-semibold text-text-primary">Settings</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Your account, connections, and the context Flow works from.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {hasClerk && <AccountCard />}
        <WorkspaceCard demoMode={demoMode} />
        <IntegrationsCard />
        <GroundCard />
      </div>
    </div>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-surface-raised p-5 shadow-sm">
      <h2 className="font-brand text-base font-semibold text-text-primary">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function AccountCard() {
  const { isLoaded, user } = useUser()

  const name = user?.fullName ?? user?.username ?? null
  const email = user?.primaryEmailAddress?.emailAddress ?? null
  const initials = (name ?? email ?? '?')
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('')

  return (
    <Card title="Account">
      {!isLoaded ? (
        <p className="text-sm text-text-secondary">Flow is thinking...</p>
      ) : (
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-pill bg-primary-subtle font-brand text-sm font-semibold text-primary">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-text-primary">{name ?? 'Signed in'}</p>
            {email && <p className="truncate text-xs text-text-secondary">{email}</p>}
          </div>
        </div>
      )}
    </Card>
  )
}

function WorkspaceCard({ demoMode }: { demoMode: boolean }) {
  return (
    <Card title="Workspace">
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-secondary">Data source</p>
        <span className="flex items-center gap-1.5 rounded-pill bg-surface-subtle px-2.5 py-1 text-xs font-medium text-text-secondary">
          <StatusDot connected={!demoMode} />
          {demoMode ? 'Demo' : 'Live'}
        </span>
      </div>
      <p className="mt-3 text-sm text-text-secondary">
        {demoMode
          ? 'Running on seeded data. Slack and Notion are served from fixtures, and Explore runs a simulated sandbox.'
          : 'Connected to live data. Slack, Notion, and GitHub respond from your configured credentials.'}
      </p>
    </Card>
  )
}

function IntegrationsCard() {
  const { data, loading, error } = useConnectStatus()

  return (
    <Card title="Integrations">
      {error ? (
        <p className="text-sm text-error">Something didn&apos;t land — try refreshing.</p>
      ) : loading && !data ? (
        <p className="text-sm text-text-secondary">Flow is thinking...</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data?.integrations.map((integration) => (
            <li key={integration.id} className="flex items-center justify-between">
              <span className="text-sm text-text-primary">{integration.label}</span>
              <span className="flex items-center gap-1.5 text-xs text-text-secondary">
                <StatusDot connected={integration.connected} />
                {integration.connected ? 'Connected' : 'Not connected'}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Link
        href="/connect"
        className="mt-4 inline-block text-xs font-medium text-primary transition-colors duration-fast hover:text-primary-hover"
      >
        Manage in Connect
      </Link>
    </Card>
  )
}

function GroundCard() {
  const [state, setState] = useState<SyncState>({ kind: 'idle' })

  async function resynthesize() {
    setState({ kind: 'pending' })
    try {
      const res = await fetch('/api/ground/synthesize', { cache: 'no-store' })
      if (!res.ok) throw new Error('synthesize_failed')
      const json = (await res.json()) as { preview?: string }
      setState(json.preview ? { kind: 'done', preview: json.preview } : { kind: 'done' })
    } catch {
      setState({ kind: 'error' })
    }
  }

  return (
    <Card title="Ground">
      <p className="text-sm text-text-secondary">
        Flow keeps a synthesized view of your team&apos;s context. Re-synthesize to fold in
        recent activity.
      </p>
      <button
        onClick={resynthesize}
        disabled={state.kind === 'pending'}
        className="mt-4 rounded-pill bg-primary px-4 py-2 text-sm font-medium text-text-inverse transition-colors duration-fast hover:bg-primary-hover disabled:opacity-60"
      >
        {state.kind === 'pending' ? 'Flow is thinking...' : 'Re-synthesize'}
      </button>

      {state.kind === 'done' && (
        <div className="mt-3">
          <p className="text-sm text-success">Done. Ground re-synthesized.</p>
          {state.preview && (
            <pre className="mt-2 max-h-32 overflow-y-auto rounded-sm bg-surface-subtle p-3 font-mono text-xs text-text-secondary">
              {state.preview}
            </pre>
          )}
        </div>
      )}
      {state.kind === 'error' && (
        <p className="mt-3 text-sm text-error">Something didn&apos;t land — try again.</p>
      )}
    </Card>
  )
}
