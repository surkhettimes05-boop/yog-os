import { KpiCards } from '@/features/dashboard/kpi-cards'
import { LowStockList } from '@/features/dashboard/low-stock-list'
import { getDashboardMetrics, listLowStockProducts } from '@/features/dashboard/queries'

export default async function DashboardPage() {
  const [metrics, lowStockProducts] = await Promise.all([
    getDashboardMetrics(),
    listLowStockProducts(),
  ])

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-950">Dashboard</h1>
        <p className="mt-1 text-sm text-stone-600">Monitor sales, catalog health, and inventory risk.</p>
      </div>
      <KpiCards metrics={metrics} />
      <LowStockList products={lowStockProducts} />
    </section>
  )
}
