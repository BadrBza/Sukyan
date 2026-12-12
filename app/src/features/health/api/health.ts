import { request } from '../../../shared/lib/apiClient'
import type { Health } from '../types'

export function getHealth(): Promise<Health> {
  return request<Health>('/api/v1/health')
}
