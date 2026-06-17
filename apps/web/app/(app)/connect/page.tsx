'use client'

import { useConnectStatus, type Integration } from '@/hooks/use-connect-status'
import { StatusDot } from '@/components/connect/status-dot'
import { cn } from '@/lib/cn'

const descriptions: Record<Integration['id'], string> = {
  slack: 'Read channels and search messages. Flow summarizes where your team talks.',
  notion: 'Search pages and read docs. Runbooks, PRDs, and process live here.',
  github: 'Trigger sandbox runs and open pull requests from Explore.',
}

const tools: Record<Integration['id'], string[]> = {
  slack: ['slack_read_channel', 'slack_search'],
  notion: ['notion_search', 'notion_read_page'],
  github: ['explore_dispatch', 'playbook_publish'],
}

export default function ConnectPage() {
  const { data, loading, error, refresh } = useConnectStatus()

  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="font-brand text-2xl font-semibold text-text-primary">Connect</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Live connections to Slack, Notion, and GitHub. Flow reads where your team thinks.
          </p>
        </div>
        <button
          onClick={refresh}
          className="rounded-pill border border-border bg-surface-raised px-4 py-2 text-sm text-text-secondary transition-colors duration-fast hover:text-text-primary"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="mb-4 text-sm text-error">Something didn&apos;t land — try refreshing.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading && !data
          ? [0, 1, 2].map((i) => <IntegrationSkeleton key={i} />)
          : data?.integrations.map((integration) => (
              <IntegrationCard key={integration.id} integration={integration} />
            ))}
      </div>

      {data?.checkedAt && (
        <p className="mt-4 text-xs text-text-disabled">
          Last checked {new Date(data.checkedAt).toLocaleTimeString('en-US')}
        </p>
      )}
    </div>
  )
}

function IntegrationCard({ integration }: { integration: Integration }) {
  return (
    <div className="rounded-lg border border-border bg-surface-raised p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-brand text-base font-semibold text-text-primary">{integration.label}</h2>
        <div className="flex items-center gap-1.5">
          <StatusDot connected={integration.connected} />
          <span
            className={cn(
              'text-xs font-medium',
              integration.connected ? 'text-success' : 'text-text-secondary'
            )}
          >
            {integration.connected ? 'Connected' : 'Not connected'}
          </span>
        </div>
      </div>

      <p className="mt-2 text-sm text-text-secondary">{descriptions[integration.id]}</p>

      {integration.detail && (
        <p className="mt-2 text-xs text-text-disabled">{integration.detail}</p>
      )}
      {integration.error && !integration.connected && (
        <p className="mt-2 text-xs text-text-disabled">Reason: {integration.error}</p>
      )}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {tools[integration.id].map((t) => (
          <span
            key={t}
            className="rounded-sm bg-surface-subtle px-2 py-1 font-mono text-xs text-text-secondary"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}

function IntegrationSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-surface-raised p-5">
      <div className="h-5 w-24 rounded-sm bg-surface-subtle motion-safe:animate-pulse" />
      <div className="mt-3 h-4 w-full rounded-sm bg-surface-subtle motion-safe:animate-pulse" />
      <div className="mt-2 h-4 w-2/3 rounded-sm bg-surface-subtle motion-safe:animate-pulse" />
    </div>
  )
}
