import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { OperationsFeedEntry } from './types'

export function OperationsFeedTimeline({ entries }: { entries: OperationsFeedEntry[] }) {
  return (
    <Card className="p-5">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Recent activity timeline</h2>
        <p className="mt-1 text-sm text-stone-600">Structured memory from field, product, inventory, and founder observations.</p>
      </div>
      {entries.length === 0 ? (
        <p className="text-sm text-stone-600">No operations feed entries match these filters.</p>
      ) : (
        <ol className="space-y-4">
          {entries.map((entry) => (
            <li key={entry.id} className="border-l-2 border-amber-200 pl-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">{formatLabel(entry.category)}</Badge>
                <Badge tone={priorityTone(entry.priority)}>{entry.priority}</Badge>
                <span className="text-xs text-stone-500">{formatDate(entry.created_at)} - {entry.created_by}</span>
              </div>
              <h3 className="mt-2 font-semibold text-stone-950">{entry.title}</h3>
              <p className="mt-1 text-sm leading-6 text-stone-700">{entry.summary}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-stone-500">
                <span>Module: {entry.related_module}</span>
                {entry.tags.map((tag) => <span key={tag}>#{tag}</span>)}
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}

export function formatLabel(value: string) {
  return value.split('_').join(' ')
}

export function priorityTone(priority: OperationsFeedEntry['priority']) {
  if (priority === 'high') return 'critical'
  if (priority === 'medium') return 'warning'
  return 'neutral'
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
}
