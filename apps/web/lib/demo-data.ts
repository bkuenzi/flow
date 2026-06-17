// Seeded fixtures so the demo is fully navigable without live Slack/Notion
// credentials. Used when MERIDIAN_DEMO_MODE=1 or when a token is absent.

export interface DemoSlackMessage {
  user: string
  text: string
  ts: string
}

export interface DemoSlackChannel {
  id: string
  name: string
  messages: DemoSlackMessage[]
}

export const demoSlackChannels: DemoSlackChannel[] = [
  {
    id: 'C100PRODUCT',
    name: 'product-eng',
    messages: [
      { user: 'Priya', text: 'Personalization v2 is behind a flag in staging — Coach now reranks the daily flow by recent practice gaps.', ts: '1716460800' },
      { user: 'Marcus', text: 'Cold-start work landed: median app open is down to 1.1s from 1.7s on the Pixel 6 baseline.', ts: '1716462600' },
      { user: 'Priya', text: 'Reminder: subscription-flow changes need two reviews. Flagging for the renewal-prompt PR.', ts: '1716464400' },
      { user: 'Dana', text: 'Accessibility audit: 11 WCAG 2.2 AA issues left, mostly contrast on the streaks screen.', ts: '1716466200' },
      { user: 'Marcus', text: 'Heads up — release freeze is noon PT tomorrow for the Thursday ship.', ts: '1716468000' },
    ],
  },
  {
    id: 'C200ONCALL',
    name: 'on-call',
    messages: [
      { user: 'PagerDuty', text: 'Resolved: elevated p99 latency on the recommendations service (Redis connection pool exhaustion).', ts: '1716450000' },
      { user: 'Sam', text: 'Postmortem drafted in Notion under Engineering > Runbooks. Blameless, filed within the 48h window.', ts: '1716451800' },
    ],
  },
  {
    id: 'C300RELEASES',
    name: 'releases',
    messages: [
      { user: 'ReleaseBot', text: 'web@2026.5.21 shipped to production. 0 rollbacks.', ts: '1716440000' },
      { user: 'ReleaseBot', text: 'mobile@8.12.0 submitted to App Store review.', ts: '1716441800' },
    ],
  },
]

export interface DemoNotionPage {
  id: string
  title: string
  url: string
  lastEdited: string
  excerpt: string
}

export const demoNotionPages: DemoNotionPage[] = [
  {
    id: 'notion-runbook-oncall',
    title: 'Engineering > Runbooks > On-Call',
    url: 'https://www.notion.so/your-workspace/oncall-runbook',
    lastEdited: '2026-05-22',
    excerpt: 'Weekly rotation. First responder acknowledges within 5 minutes. Escalate to secondary after 15. Recommendations service runbook covers Redis pool sizing.',
  },
  {
    id: 'notion-personalization-prd',
    title: 'Product > Personalization v2 PRD',
    url: 'https://www.notion.so/your-workspace/personalization-v2',
    lastEdited: '2026-05-20',
    excerpt: 'Coach reranks the daily flow using recent practice gaps and time-of-day signals. Success metric: +6% day-7 retention on the treatment cohort.',
  },
  {
    id: 'notion-release-process',
    title: 'Engineering > Release Process',
    url: 'https://www.notion.so/your-workspace/release-process',
    lastEdited: '2026-05-15',
    excerpt: 'Ships Tuesdays and Thursdays. Freeze at noon PT the day before. Subscription-flow changes require two reviews.',
  },
]
