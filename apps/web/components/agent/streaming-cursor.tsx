// @no-story — single-use streaming indicator; extract to packages/ui when used in 3+ places
interface Props {
  isVisible: boolean
}

export function StreamingCursor({ isVisible }: Props) {
  if (!isVisible) return null
  return (
    <span
      className="ml-1 inline-block h-4 w-0.5 motion-safe:animate-pulse bg-text-secondary align-middle"
      aria-hidden
    />
  )
}
