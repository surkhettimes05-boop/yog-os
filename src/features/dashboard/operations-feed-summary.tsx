import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { OperationsFeedEntry } from '@/features/operations-feed/types'

export function OperationsFeedSummary({ entries }: { entries: OperationsFeedEntry[] }) {
  const latest = entries.slice(0, 4)
  const highPriority = entries.filter((entry) => entry.priority === 'high').slice(0, 3)
  const founderNotes = entries.filter((entry) => entry.category === 'founder_note').slice(0, 3)

  return (
    <Card className="p-5">
      <h2 className="text-lg font-semibold">Latest operational signals</h2>
      <p className="mt-1 text-sm text-stone-600">Daily memory feed surfaced for immediate operator attention.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <SignalColumn title="Recent signals" entries={latest} />
        <SignalColumn title="Highest priority issues" entries={highPriority} />
        <SignalColumn title="Recent founder observations" entries={founderNotes} />
      </div>
    </Card>
  )
}

function SignalColumn({ title, entries }: { title: string; entries: OperationsFeedEntry[] }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4">
      <h3 className="font-semibold text-stone-950">{title}</h3>
      {entries.length === 0 ? (
        <p className="mt-3 text-sm text-stone-600">No signals yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {entries.map((entry) => (
            <li key={entry.id} className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={entry.priority === 'high' ? 'critical' : entry.priority === 'medium' ? 'warning' : 'neutral'}>{entry.priority}</Badge>
                <span className="text-xs text-stone-500">{entry.category.split('_').join(' ')}</span>
              </div>
              <p className="text-sm font-medium text-stone-950">{entry.title}</p>
              <p className="text-xs leading-5 text-stone-600">{entry.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
