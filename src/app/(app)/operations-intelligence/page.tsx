import { LowStockList } from '@/features/dashboard/low-stock-list'
import { listLowStockProducts } from '@/features/dashboard/queries'
import { InactiveRetailerList } from '@/features/operations-intelligence/inactive-retailer-list'
import { OperationsKpiCards } from '@/features/operations-intelligence/kpi-cards'
import {
  getOperationsIntelligenceMetrics,
  getOperationsValidationSummary,
  listInactiveRetailers,
} from '@/features/operations-intelligence/queries'
import { ValidationSignals } from '@/features/operations-intelligence/validation-signals'
export default async function OperationsIntelligencePage() {
  const [metrics, validationSummary, lowStockProducts, inactiveRetailers] = await Promise.all([
    getOperationsIntelligenceMetrics(),
    getOperationsValidationSummary(),
    listLowStockProducts(),
    listInactiveRetailers(),
  ])
  return <section className="space-y-6"><div><h1 className="text-2xl font-semibold">Operations Intelligence</h1><p className="mt-1 text-sm text-stone-600">Monitor reorder behavior, product movement, and operating risk.</p></div><OperationsKpiCards metrics={metrics} /><ValidationSignals summary={validationSummary} /><div className="grid gap-6 xl:grid-cols-2"><LowStockList products={lowStockProducts} /><InactiveRetailerList retailers={inactiveRetailers} /></div></section>
}
