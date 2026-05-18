import { Card } from '@/components/ui/card'
import type { ValidationDashboardSummary } from './types'

export function ProductValidationSummaryCards({ summary }: { summary: ValidationDashboardSummary }) {
  const cards = [
    { label: 'Best performing flavor', value: summary.best_performing_flavor ?? 'No signal yet' },
    { label: 'Fastest reorder flavor', value: summary.fastest_reorder_product ?? 'No signal yet' },
    { label: 'Packaging issue alerts', value: String(summary.packaging_issue_count) },
    { label: 'Strongest repeat retailer', value: summary.strongest_repeat_retailer ?? 'No signal yet' },
  ]

  return (
    <div className="grid gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <Card as="article" className="p-5" key={card.label}>
          <p className="text-sm text-stone-600">{card.label}</p>
          <p className="mt-2 text-lg font-semibold">{card.value}</p>
        </Card>
      ))}
    </div>
  )
}
