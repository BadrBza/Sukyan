import { request } from '../../../shared/lib/apiClient'
import type { ChatInput, ChatOutput } from '../types'

// Pose une question ecrite a l'assistant (pas encore utilise par la page).
export function sendChat(input: ChatInput): Promise<ChatOutput> {
  return request<ChatOutput>('/api/v1/model/chat', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}
