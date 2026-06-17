// @no-story — used only in Explore results; extract to packages/ui after 3+ uses
interface Props {
  prUrl: string
}

export function PrPreview({ prUrl }: Props) {
  const number = prUrl.split('/').pop()
  return (
    <a
      href={prUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-lg border border-success-subtle bg-success-subtle p-4 transition-colors duration-fast hover:border-success"
    >
      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-pill bg-success text-text-inverse">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M4 3v7a2 2 0 0 0 2 2h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="4" cy="3" r="1.5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="8" cy="12" r="1.5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="12" cy="4" r="1.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-text-primary">Pull request opened{number ? ` — #${number}` : ''}</p>
        <p className="truncate text-xs text-text-secondary">{prUrl}</p>
      </div>
    </a>
  )
}
