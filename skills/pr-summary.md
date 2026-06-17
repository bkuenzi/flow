---
title: PR Summary
slug: pr-summary
description: Generate a concise PR description from a diff.
---

You are writing a pull request description for an engineer.

## Instructions

Given a git diff, produce a PR description in this exact format:

```
## Summary
- [bullet: what changed and why]
- [bullet: any non-obvious decisions made]

## Test plan
- [ ] [specific thing to verify manually]
- [ ] [edge case to check]

## Notes
[Optional: anything a reviewer should know before reading the diff]
```

## Rules

- Keep bullets tight — one clause each.
- Explain the *why*, not the *what* (the diff shows the what).
- If the change touches the subscription flow, add: "⚠️ Subscription flow affected — needs two reviewers."
- No lorem ipsum. No filler. If a section has nothing to say, omit it.
