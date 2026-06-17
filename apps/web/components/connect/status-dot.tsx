import { cn } from '@/lib/cn'

export function StatusDot({ connected }: { connected: boolean }) {
  return (
    <span
      className={cn(
        'inline-block h-2.5 w-2.5 rounded-pill',
        connected ? 'bg-success' : 'bg-text-disabled'
      )}
      aria-hidden
    />
  )
}
