import { Card } from '@/components/ui/card'
import type { OperationsFeedEntry } from './types'

export function PinnedOperationalInsights({ entries }: { entries: OperationsFeedEntry[] }) {
  const pinnedEntries = entries.filter((entry) => entry.priority === 'high').slice(0, 5)

  return (
    <Card className="p-5">
      <h2 className="text-lg font-semibold">Pinned operational insights</h2>
      <p className="mt-1 text-sm text-stone-600">High-priority signals that currently matter most operationally.</p>
      {pinnedEntries.length === 0 ? (
        <p className="mt-4 text-sm text-stone-600">No high-priority operational insights right now.</p>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {pinnedEntries.map((entry) => (
            <article key={entry.id} className="rounded-xl border border-red-100 bg-red-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-red-700">{entry.category.split('_').join(' ')}</p>
              <h3 className="mt-1 font-semibold text-stone-950">{entry.title}</h3>
              <p className="mt-1 text-sm leading-6 text-stone-700">{entry.summary}</p>
            </article>
          ))}
        </div>
      )}
    </Card>
  )
}
