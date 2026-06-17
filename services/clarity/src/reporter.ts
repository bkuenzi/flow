import type { Violation } from './scanner'

export function formatReport(violations: Violation[]): string {
  if (violations.length === 0) {
    return 'Clarity: clean. No violations found.\n'
  }

  const byRule = new Map<string, Violation[]>()
  for (const v of violations) {
    const list = byRule.get(v.rule) ?? []
    list.push(v)
    byRule.set(v.rule, list)
  }

  const lines: string[] = ['Clarity: violations found.', '']
  for (const [rule, items] of byRule) {
    lines.push(`[${rule}] — ${items.length}`)
    for (const v of items) {
      lines.push(`  ${v.file}:${v.line}  ${v.message}`)
    }
    lines.push('')
  }
  lines.push(`${violations.length} violation(s) across ${byRule.size} rule(s).`)
  return lines.join('\n') + '\n'
}
