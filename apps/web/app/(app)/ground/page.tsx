import { readFileSync, statSync } from 'fs'
import { join } from 'path'

function loadGround(): { content: string; mtime: Date | null } {
  try {
    const groundPath = join(process.cwd(), '..', '..', 'memory', 'ground.md')
    const content = readFileSync(groundPath, 'utf-8')
    const { mtime } = statSync(groundPath)
    return { content, mtime }
  } catch {
    return { content: '', mtime: null }
  }
}

export default function GroundPage() {
  const { content, mtime } = loadGround()

  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-6">
        <h1 className="font-brand text-2xl font-semibold text-text-primary">Ground</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Synthesized team context. This context is loaded at every Flow session.
        </p>
        {mtime && (
          <p className="mt-1 text-xs text-text-disabled">
            Last updated{' '}
            {mtime.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto rounded-lg border border-border bg-surface-raised p-6">
        {content ? (
          <pre className="whitespace-pre-wrap font-mono text-sm text-text-primary leading-relaxed">
            {content}
          </pre>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-text-secondary">No ground context available.</p>
          </div>
        )}
      </div>
    </div>
  )
}
