import { Card } from '@/components/ui/card'
import type { OperationsIntelligenceMetrics } from './queries'
export function OperationsKpiCards({ metrics }: { metrics: OperationsIntelligenceMetrics }) {
  const items = [
    ['Average reorder cycle', `${metrics.averageReorderCycleDays} days`],
    ['Repeat retailer %', `${metrics.repeatRetailerPercentage}%`],
    ['Top moving SKU', metrics.topMovingSku ?? '—'],
  ]
  return <div className="grid gap-4 md:grid-cols-3">{items.map(([label, value]) => <Card className="p-5" key={label}><p className="text-sm text-stone-600">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></Card>)}</div>
}
