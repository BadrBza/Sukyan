import { useBackendStatus } from '../hooks/useBackendStatus'
import type { BackendStatus as Status } from '../types'

const LABELS: Record<Status, string> = {
  loading: 'Vérification…',
  ok: 'API en ligne',
  down: 'API hors ligne',
}

const DOT_COLORS: Record<Status, string> = {
  loading: 'bg-zinc-300',
  ok: 'bg-green-500',
  down: 'bg-red-500',
}

// Pastille discrete : le backend repond-il ?
export function BackendStatus() {
  const status = useBackendStatus()
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600">
      <span className={`size-2 rounded-full ${DOT_COLORS[status]}`} />
      {LABELS[status]}
    </span>
  )
}
