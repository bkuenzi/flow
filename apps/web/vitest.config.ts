import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('.', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['lib/**/*.test.ts'],
    env: {
      DATABASE_URL: 'postgresql://user:password@localhost:5432/db?sslmode=require',
      GOOGLE_GENERATIVE_AI_API_KEY: 'AIzaTest',
      GITHUB_TOKEN: 'ghp_test',
      GITHUB_OWNER: 'bkuenzi',
      GITHUB_REPO: 'flow',
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_dummy',
      CLERK_SECRET_KEY: 'sk_test_dummy',
      MERIDIAN_DEMO_MODE: '1',
    },
  },
})
