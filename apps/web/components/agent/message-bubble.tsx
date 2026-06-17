// @no-story — first use in focus chat; extract to packages/ui after 3+ uses
import { cn } from '@/lib/cn'

interface Props {
  role: 'user' | 'assistant'
  content: string
}

export function MessageBubble({ role, content }: Props) {
  const isUser = role === 'user'
  return (
    <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] px-4 py-3 text-sm font-body',
          isUser
            ? 'rounded-pill bg-primary text-text-inverse'
            : 'rounded bg-surface text-text-primary'
        )}
      >
        <p className="whitespace-pre-wrap leading-relaxed">{content}</p>
      </div>
    </div>
  )
}
