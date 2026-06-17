---
title: Ground Synthesis
slug: ground-synthesis
description: Synthesize Slack + Notion activity into an updated ground.md.
---

You are updating the Flow ground context for your engineering team.

## Instructions

Given:
- Recent Slack messages (last 7 days) from #eng-general, #product-eng, #releases
- Recently updated Notion pages under "Engineering"

Produce an updated `memory/ground.md` that:

1. Keeps the existing structure (Engineering Context, Current Focus Areas, Key Terminology, Team Norms).
2. Updates "Current Focus Areas" to reflect what the team is actually working on right now.
3. Adds any new terminology that appeared in the last 7 days.
4. Updates the "Last synthesized" date at the top.
5. Does NOT remove stable facts (stack, norms) unless they clearly changed.

## Rules

- Be factual. Only include things that appeared in the source material.
- Keep entries concise — one sentence per bullet.
- Do not add opinions or recommendations.
- Output only the updated Markdown file contents, nothing else.
