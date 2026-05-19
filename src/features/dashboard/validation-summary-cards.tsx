import { Card } from '@/components/ui/card'
import type { DashboardValidationSummary } from './queries'

export function ValidationSummaryCards({
  summary,
}: {
  summary: DashboardValidationSummary
}) {
  const cards = [
    {
      label: 'Best performing flavor',
      value: summary.bestPerformingFlavor ?? '—',
    },
    {
      label: 'Fastest reorder product',
      value: summary.fastestReorderProduct ?? '—',
    },
    {
      label: 'Packaging issues',
      value: `${summary.packagingIssueCount} open signals`,
    },
    {
      label: 'Strongest repeat retailer',
      value: summary.strongestRepeatRetailer ?? '—',
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card as="article" className="p-5" key={card.label}>
          <p className="text-sm text-stone-600">{card.label}</p>
          <p className="mt-2 text-lg font-semibold tracking-tight text-stone-950">
            {card.value}
          </p>
        </Card>
      ))}
    </div>
  )
}
