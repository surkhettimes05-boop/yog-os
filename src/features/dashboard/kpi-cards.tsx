import type { DashboardMetrics } from './queries'
import { Card } from '@/components/ui/card'

export function KpiCards({ metrics }: { metrics: DashboardMetrics }) {
  const cards = [
    { label: 'Open orders', value: metrics.openOrders.toLocaleString() },
    { label: 'Delayed payments', value: metrics.delayedPayments.toLocaleString() },
    { label: 'Low-stock products', value: metrics.lowStockProducts.toLocaleString() },
    { label: 'Inactive retailers', value: metrics.inactiveRetailers.toLocaleString() },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card as="article" className="p-5" key={card.label}>
          <p className="text-sm text-stone-600">{card.label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-stone-950">{card.value}</p>
        </Card>
      ))}
    </div>
  )
}
