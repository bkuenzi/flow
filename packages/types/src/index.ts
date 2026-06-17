export type Primitive = 'focus' | 'explore' | 'playbook' | 'connect' | 'ground'

export type MessageRole = 'user' | 'assistant' | 'tool'

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  toolCalls?: ToolCall[]
  createdAt: string
}

export interface ToolCall {
  id: string
  name: string
  input: Record<string, unknown>
  output?: string
  state: 'pending' | 'running' | 'done' | 'error'
}

export interface ExploreJob {
  id: string
  runId?: string
  description: string
  status: 'pending' | 'running' | 'success' | 'failure'
  prUrl?: string
  prNumber?: number
  createdAt: string
}

export interface Skill {
  id: string
  slug: string
  title: string
  description: string
  content: string
  publishedAt?: string
}

export interface IntegrationStatus {
  id: 'slack' | 'notion' | 'github'
  label: string
  connected: boolean
  lastCheckedAt: string
  error?: string
}
