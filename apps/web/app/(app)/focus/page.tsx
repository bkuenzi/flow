'use client'

import { useRef, useEffect } from 'react'
import { useAgentStream } from '@/hooks/use-agent-stream'
import { MessageBubble } from '@/components/agent/message-bubble'
import { StreamingCursor } from '@/components/agent/streaming-cursor'

export default function FocusPage() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, error } = useAgentStream()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-6">
        <h1 className="font-brand text-2xl font-semibold text-text-primary">Focus</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Your AI coworker. Ask anything.
        </p>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-border bg-surface-raised">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-text-secondary">
                Ask Flow anything.
              </p>
            </div>
          ) : (
            messages
              .filter((m) => m.role === 'user' || m.role === 'assistant')
              .map((m) => (
                <MessageBubble
                  key={m.id}
                  role={m.role as 'user' | 'assistant'}
                  content={m.content}
                />
              ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded bg-surface px-4 py-3 text-sm text-text-secondary">
                Flow is thinking
                <StreamingCursor isVisible />
              </div>
            </div>
          )}
          {error && (
            <p className="text-sm text-error px-2">
              Something didn&apos;t land — try again.
            </p>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-border p-4">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <textarea
              value={input}
              onChange={handleInputChange}
              placeholder="Ask Flow..."
              rows={1}
              disabled={isLoading}
              className="flex-1 resize-none rounded bg-surface px-3 py-2 text-sm font-body text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  e.currentTarget.form?.requestSubmit()
                }
              }}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="rounded-pill bg-primary px-4 py-2 text-sm font-body font-medium text-text-inverse transition-colors duration-fast hover:bg-primary-hover disabled:opacity-50"
            >
              {isLoading ? 'Thinking...' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
