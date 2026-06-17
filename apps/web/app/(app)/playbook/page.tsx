'use client'

import { useEffect, useState, useCallback } from 'react'
import { cn } from '@/lib/cn'

interface Skill {
  slug: string
  title: string
  description: string
  body: string
}

const EMPTY: Skill = { slug: '', title: '', description: '', body: '' }

export default function PlaybookPage() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState<Skill>(EMPTY)
  const [isNew, setIsNew] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  const loadSkills = useCallback(async () => {
    try {
      const res = await fetch('/api/playbook', { cache: 'no-store' })
      const json = (await res.json()) as { skills: Skill[] }
      setSkills(json.skills)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSkills()
  }, [loadSkills])

  function selectSkill(skill: Skill) {
    setDraft(skill)
    setIsNew(false)
    setMessage(null)
  }

  function newSkill() {
    setDraft(EMPTY)
    setIsNew(true)
    setMessage(null)
  }

  async function publish() {
    setPublishing(true)
    setMessage(null)
    try {
      const res = await fetch('/api/playbook/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
      const json = (await res.json()) as { error?: string; demo?: boolean }
      if (!res.ok) throw new Error(json.error ?? 'Publish failed.')
      setMessage({
        kind: 'ok',
        text: json.demo ? 'Published in demo mode — no commit was made.' : 'Published. Commit pushed to GitHub.',
      })
      setIsNew(false)
      await loadSkills()
    } catch (err) {
      setMessage({ kind: 'error', text: (err as Error).message })
    } finally {
      setPublishing(false)
    }
  }

  const canPublish = draft.slug.trim() && draft.title.trim() && draft.body.trim() && !publishing

  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-6">
        <h1 className="font-brand text-2xl font-semibold text-text-primary">Playbook</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Team expertise, versioned in git. Write a skill, publish it, invoke it anywhere.
        </p>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 overflow-hidden lg:grid-cols-[18rem_1fr]">
        <aside className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface-raised">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="text-sm font-medium text-text-primary">Skills</span>
            <button
              onClick={newSkill}
              className="rounded-pill bg-primary-subtle px-3 py-1 text-xs font-medium text-primary transition-colors duration-fast hover:bg-primary hover:text-text-inverse"
            >
              New
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {loading ? (
              <div className="space-y-2 p-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-12 rounded bg-surface-subtle motion-safe:animate-pulse" />
                ))}
              </div>
            ) : skills.length === 0 ? (
              <p className="p-3 text-sm text-text-secondary">No skills yet. Write the first one.</p>
            ) : (
              <ul className="space-y-0.5" role="list">
                {skills.map((s) => (
                  <li key={s.slug}>
                    <button
                      onClick={() => selectSkill(s)}
                      className={cn(
                        'w-full rounded px-3 py-2 text-left transition-colors duration-fast',
                        draft.slug === s.slug && !isNew
                          ? 'bg-primary-subtle text-primary'
                          : 'text-text-secondary hover:bg-surface-subtle hover:text-text-primary'
                      )}
                    >
                      <span className="block text-sm font-medium">{s.title}</span>
                      <span className="block truncate text-xs text-text-disabled">{s.description}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        <section className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface-raised">
          <div className="flex flex-col gap-3 overflow-y-auto p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Title">
                <input
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="Code Review"
                  className="w-full rounded bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </Field>
              <Field label="Slug">
                <input
                  value={draft.slug}
                  onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                  disabled={!isNew}
                  placeholder="code-review"
                  className="w-full rounded bg-surface px-3 py-2 font-mono text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                />
              </Field>
            </div>
            <Field label="Description">
              <input
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                placeholder="Review a PR for correctness and CLAUDE.md compliance."
                className="w-full rounded bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </Field>
            <Field label="Instructions">
              <textarea
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                placeholder="You are a senior software engineer..."
                rows={14}
                className="w-full resize-none rounded bg-surface px-3 py-2 font-mono text-sm leading-relaxed text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </Field>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-3">
            {message ? (
              <p className={cn('text-sm', message.kind === 'ok' ? 'text-success' : 'text-error')}>
                {message.text}
              </p>
            ) : (
              <span className="text-xs text-text-disabled">
                {isNew ? 'New skill' : `Editing ${draft.slug}`}
              </span>
            )}
            <button
              onClick={publish}
              disabled={!canPublish}
              className="rounded-pill bg-primary px-4 py-2 text-sm font-medium text-text-inverse transition-colors duration-fast hover:bg-primary-hover disabled:opacity-50"
            >
              {publishing ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-text-secondary">{label}</span>
      {children}
    </label>
  )
}
