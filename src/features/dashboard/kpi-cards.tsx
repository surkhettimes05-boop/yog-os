import type { DashboardMetrics } from './queries'

const currencyFormatter = new Intl.NumberFormat('en-NP', {
  style: 'currency',
  currency: 'NPR',
  maximumFractionDigits: 2,
})

export function KpiCards({ metrics }: { metrics: DashboardMetrics }) {
  const cards = [
    { label: 'Total retailers', value: metrics.totalRetailers.toLocaleString() },
    { label: 'Total products', value: metrics.totalProducts.toLocaleString() },
    { label: 'Total orders', value: metrics.totalOrders.toLocaleString() },
    { label: 'Total revenue', value: currencyFormatter.format(metrics.totalRevenue) },
    { label: 'Inventory value', value: currencyFormatter.format(metrics.totalInventoryValue) },
    { label: 'Low-stock products', value: metrics.lowStockProducts.toLocaleString() },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <article className="rounded-2xl border border-stone-200 bg-stone-50 p-5 shadow-sm" key={card.label}>
          <p className="text-sm text-stone-600">{card.label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-stone-950">{card.value}</p>
        </article>
      ))}
    </div>
  )
}
