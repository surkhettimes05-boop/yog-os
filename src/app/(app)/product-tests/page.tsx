import { ProductTestForm } from '@/features/product-tests/product-test-form'
import { ProductTestSummaryCards } from '@/features/product-tests/summary-cards'
import { ProductTestTable } from '@/features/product-tests/product-test-table'
import { getLatestFieldInsight, getProductTestSummary, listProductTests } from '@/features/product-tests/queries'
import { listProducts } from '@/features/products/queries'

export default async function ProductTestsPage() {
  const [summary, latestInsight, tests, products] = await Promise.all([
    getProductTestSummary(),
    getLatestFieldInsight(),
    listProductTests(),
    listProducts(),
  ])
  return <div className="space-y-6">
    <div><h1 className="text-2xl font-semibold">Product Testing Lab</h1></div>
    <ProductTestSummaryCards summary={summary} latestInsight={latestInsight} />
    <ProductTestForm products={products} />
    <ProductTestTable tests={tests} products={products} />
  </div>
}
