export const duration = {
  fast: '150ms',
  base: '200ms',
  moderate: '300ms',
  slow: '500ms',
} as const

export const easing = {
  standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
  decelerate: 'cubic-bezier(0, 0, 0.2, 1)',
  accelerate: 'cubic-bezier(0.4, 0, 1, 1)',
} as const

export const shadow = {
  sm: '0 1px 3px rgba(75,81,97,0.08), 0 1px 2px rgba(75,81,97,0.06)',
  md: '0 4px 8px rgba(75,81,97,0.10), 0 2px 4px rgba(75,81,97,0.06)',
  lg: '0 8px 24px rgba(75,81,97,0.12), 0 4px 8px rgba(75,81,97,0.08)',
} as const
