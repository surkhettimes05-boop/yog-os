import { Card } from '@/components/ui/card'
import type { ProductTestSummary } from './types'

export function ProductTestSummaryCards({
  summary,
  latestInsight,
}: {
  summary: ProductTestSummary
  latestInsight: string
}) {
  const cards = [
    { label: 'Average taste score', value: summary.averageTasteScore.toFixed(1) },
    { label: 'Average crunch score', value: summary.averageCrunchScore.toFixed(1) },
    { label: 'Would buy again', value: `${summary.wouldBuyAgainPercent.toFixed(0)}%` },
    { label: 'Latest Field Insight', value: latestInsight },
  ]

  return (
    <div className="grid gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <Card as="article" className="p-5" key={card.label}>
          <p className="text-sm text-stone-600">{card.label}</p>
          <p className="mt-2 text-lg font-semibold text-stone-950">{card.value}</p>
        </Card>
      ))}
    </div>
  )
}
