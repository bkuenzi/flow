import { describe, it, expect } from 'vitest'
import { parseSkill, serializeSkill, isValidSlug } from './skills'

describe('parseSkill', () => {
  it('parses frontmatter and body', () => {
    const raw = `---\ntitle: Code Review\nslug: code-review\ndescription: Review a PR.\n---\n\nYou are a reviewer.\n`
    const skill = parseSkill('code-review', raw)
    expect(skill.title).toBe('Code Review')
    expect(skill.slug).toBe('code-review')
    expect(skill.description).toBe('Review a PR.')
    expect(skill.body).toBe('You are a reviewer.')
  })

  it('falls back to the filename slug when frontmatter is missing', () => {
    const skill = parseSkill('orphan', 'just a body, no frontmatter')
    expect(skill.slug).toBe('orphan')
    expect(skill.title).toBe('orphan')
    expect(skill.body).toBe('just a body, no frontmatter')
  })

  it('handles values containing colons', () => {
    const raw = `---\ntitle: Ratio: contrast\nslug: ratio\ndescription: x\n---\nbody`
    const skill = parseSkill('ratio', raw)
    expect(skill.title).toBe('Ratio: contrast')
  })
})

describe('serializeSkill round-trips through parseSkill', () => {
  it('preserves fields', () => {
    const original = { slug: 'pr-summary', title: 'PR Summary', description: 'Summarize a diff.', body: 'Do the thing.' }
    const reparsed = parseSkill('pr-summary', serializeSkill(original))
    expect(reparsed).toEqual(original)
  })
})

describe('isValidSlug', () => {
  it('accepts lowercase hyphenated slugs', () => {
    expect(isValidSlug('code-review')).toBe(true)
    expect(isValidSlug('clarity')).toBe(true)
  })

  it('rejects invalid slugs', () => {
    expect(isValidSlug('Code Review')).toBe(false)
    expect(isValidSlug('code_review')).toBe(false)
    expect(isValidSlug('-leading')).toBe(false)
    expect(isValidSlug('trailing-')).toBe(false)
    expect(isValidSlug('')).toBe(false)
  })
})
