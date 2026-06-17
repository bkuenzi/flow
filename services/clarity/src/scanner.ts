import { glob } from 'glob'
import { readFileSync } from 'fs'
import { join, relative } from 'path'
import { formatReport } from './reporter'

export interface Violation {
  file: string
  line: number
  rule: string
  message: string
}

const HEX_REGEX = /#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})\b/g
// Files where raw hex is expected: the token source of truth and config files.
const SKIP = /globals\.css|tokens\/|\.config\.(ts|js|mjs)$/

function repoRoot(): string {
  // process.cwd() is services/clarity when run via `pnpm --filter clarity scan`.
  return join(process.cwd(), '..', '..')
}

export async function scan(): Promise<Violation[]> {
  const root = repoRoot()
  const files = await glob('apps/web/**/*.{ts,tsx,css}', {
    cwd: root,
    absolute: true,
    ignore: ['**/node_modules/**', '**/.next/**'],
  })

  const violations: Violation[] = []

  for (const file of files) {
    const rel = relative(root, file)
    if (SKIP.test(rel)) continue
    const lines = readFileSync(file, 'utf8').split('\n')
    lines.forEach((line: string, i: number) => {
      for (const match of line.matchAll(HEX_REGEX)) {
        violations.push({
          file: rel,
          line: i + 1,
          rule: 'no-hardcoded-hex',
          message: `Hardcoded color ${match[0]} — use var(--color-*) or a Tailwind semantic class`,
        })
      }
    })
  }

  return violations
}

scan().then((violations) => {
  const report = formatReport(violations)
  if (violations.length === 0) {
    process.stdout.write(report)
    process.exit(0)
  }
  process.stderr.write(report)
  process.exit(1)
})
