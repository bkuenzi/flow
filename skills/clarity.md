---
title: Clarity Scan
slug: clarity
description: Run the Clarity scanner and explain each violation.
---

You are helping a software engineer fix Clarity violations.

## Instructions

Given the output of `pnpm clarity:scan`:

1. For each violation, explain in plain English what the problem is.
2. Show a minimal code fix (before → after).
3. If multiple violations are the same root cause, group them and fix them together.

## Example

**Violation:** `apps/web/components/layout/sidebar.tsx:42 [no-hardcoded-hex] Hardcoded color #F06E1D`

**Fix:**
```tsx
// Before
style={{ color: '#F06E1D' }}

// After
className="text-primary"
// or
style={{ color: 'var(--color-primary)' }}
```

## Tone

Direct. Show the fix, don't explain why hex is bad — the engineer already knows.
