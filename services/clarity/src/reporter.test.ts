import { describe, it, expect } from 'vitest'
import { formatReport } from './reporter'
import type { Violation } from './scanner'

describe('formatReport', () => {
  it('reports clean when there are no violations', () => {
    const out = formatReport([])
    expect(out).toContain('clean')
  })

  it('groups violations by rule and counts them', () => {
    const violations: Violation[] = [
      { file: 'a.tsx', line: 1, rule: 'no-hardcoded-hex', message: 'x' },
      { file: 'b.tsx', line: 2, rule: 'no-hardcoded-hex', message: 'y' },
    ]
    const out = formatReport(violations)
    expect(out).toContain('[no-hardcoded-hex] — 2')
    expect(out).toContain('a.tsx:1')
    expect(out).toContain('b.tsx:2')
    expect(out).toContain('2 violation(s) across 1 rule(s).')
  })
})
