import { z } from 'zod'

const schema = z.object({
  DATABASE_URL: z.string().url(),
  DIRECT_DATABASE_URL: z.string().url().optional(),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1),
  GITHUB_TOKEN: z.string().min(1),
  GITHUB_OWNER: z.string().min(1),
  GITHUB_REPO: z.string().min(1),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().optional().default(''),
  CLERK_SECRET_KEY: z.string().optional().default(''),
  SLACK_BOT_TOKEN: z.string().optional(),
  NOTION_API_KEY: z.string().optional(),
  CRON_SECRET: z.string().optional(),
  MERIDIAN_DEMO_MODE: z
    .enum(['0', '1'])
    .optional()
    .transform((v) => v === '1'),
})

export const env = schema.parse(process.env)

export const isDemoMode = env.MERIDIAN_DEMO_MODE === true
