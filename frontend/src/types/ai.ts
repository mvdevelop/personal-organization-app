export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export type AIActionType =
  | 'create_task'
  | 'create_habit'
  | 'create_note'
  | 'create_goal'
  | 'update_task'
  | 'generic'

export interface AIAction {
  type: AIActionType
  data?: Record<string, unknown>
  description: string
}

export interface AIChatResponse {
  response: string
  tokensUsed: number
  provider: string
  actions: AIAction[]
}

export interface AIHistory {
  messages: ChatMessage[]
}

export interface DailyBriefing {
  briefing: string
}

export interface TaskSuggestions {
  suggestions: string
}

export type AIProviderType = 'openrouter' | 'openai' | 'anthropic' | 'google'

export interface AIProviderConfig {
  type: AIProviderType
  model: string
  isEnabled: boolean
  isDefault: boolean
  apiKey: string // mascarado para exibição
  lastConnectionTestAt?: string | null
  lastConnectionTestSuccess?: boolean | null
  lastConnectionTestError?: string | null
}

export interface AISettings {
  providers: AIProviderConfig[]
  maxTokens: number
  temperature: number
  systemPrompt?: string
}

export interface SaveProviderInput {
  type: AIProviderType
  apiKey?: string
  model?: string
  isEnabled?: boolean
  isDefault?: boolean
  maxTokens?: number
  temperature?: number
  systemPrompt?: string
}

export interface TestConnectionInput {
  type: AIProviderType
  apiKey: string
  model?: string
}

export interface TestConnectionResult {
  success: boolean
  error?: string
  model?: string
}
