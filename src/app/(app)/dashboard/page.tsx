import { KpiCards } from '@/features/dashboard/kpi-cards'
import { DelayedPaymentList } from '@/features/dashboard/delayed-payment-list'
import { DashboardFilterBar } from '@/features/dashboard/filter-bar'
import { LowStockList } from '@/features/dashboard/low-stock-list'
import {
  getDashboardMetrics,
  getDashboardValidationSummary,
  listDelayedPaymentOrders,
  listLowStockProducts,
  listDashboardOperationsFeed,
} from '@/features/dashboard/queries'
import { ValidationSummaryCards } from '@/features/dashboard/validation-summary-cards'
import { OperationsFeedSummary } from '@/features/dashboard/operations-feed-summary'
import { listActiveProducts } from '@/features/products/queries'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | undefined>>
}) {
  const filters = (await searchParams) ?? {}
  const [metrics, validationSummary, operationsFeed, lowStockProducts, delayedPayments, products] = await Promise.all([
    getDashboardMetrics(),
    getDashboardValidationSummary(),
    listDashboardOperationsFeed(),
    listLowStockProducts(filters),
    listDelayedPaymentOrders(filters),
    listActiveProducts(),
  ])

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-950">Dashboard</h1>
        <p className="mt-1 text-sm text-stone-600">See what needs attention today.</p>
      </div>
      <DashboardFilterBar
        cities={['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Biratnagar', 'Bharatpur']}
        products={products.map((product) => ({ id: product.id, name: product.name }))}
        retailerTypes={['kirana', 'wholesaler', 'modern_trade', 'canteen']}
        values={filters}
      />
      <KpiCards metrics={metrics} />
      <ValidationSummaryCards summary={validationSummary} />
      <OperationsFeedSummary entries={operationsFeed} />
      <div className="grid gap-6 xl:grid-cols-2">
        <LowStockList products={lowStockProducts} />
        <DelayedPaymentList orders={delayedPayments} />
      </div>
    </section>
  )
}
