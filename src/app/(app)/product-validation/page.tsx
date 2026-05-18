import { ConsumptionObservationForm } from '@/features/product-validation/consumption-observation-form'
import { ConsumptionObservationTable } from '@/features/product-validation/consumption-observation-table'
import { FlavorComparison } from '@/features/product-validation/flavor-comparison'
import { FlavorVersionForm } from '@/features/product-validation/flavor-version-form'
import { FlavorVersionTable } from '@/features/product-validation/flavor-version-table'
import { PackagingTestForm } from '@/features/product-validation/packaging-test-form'
import { PackagingTestTable } from '@/features/product-validation/packaging-test-table'
import {
  getValidationDashboardSummary,
  listConsumptionObservations,
  listFlavorPerformanceSummary,
  listFlavorVersions,
  listPackagingTests,
  listReorderAnalysis,
} from '@/features/product-validation/queries'
import { ReorderAnalysisForm } from '@/features/product-validation/reorder-analysis-form'
import { ReorderAnalysisTable } from '@/features/product-validation/reorder-analysis-table'
import { ProductValidationSummaryCards } from '@/features/product-validation/summary-cards'
import { listActiveProducts } from '@/features/products/queries'
import { listOrderableRetailers } from '@/features/retailers/queries'

export default async function ProductValidationPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>
}) {
  const filters = (await searchParams) ?? {}
  const query = filters.q?.trim().toLowerCase() ?? ''
  const [summary, flavorVersions, observations, packagingTests, reorderAnalyses, flavors, products, retailers] =
    await Promise.all([
      getValidationDashboardSummary(),
      listFlavorVersions(),
      listConsumptionObservations(),
      listPackagingTests(),
      listReorderAnalysis(),
      listFlavorPerformanceSummary(),
      listActiveProducts(),
      listOrderableRetailers(),
    ])

  const visibleFlavorVersions = query
    ? flavorVersions.filter((item) => includesQuery(query, item.product_name, item.version_name, item.notes))
    : flavorVersions
  const visibleObservations = query
    ? observations.filter((item) =>
        includesQuery(query, item.tester_name, item.product_name, item.flavor_version_name, item.reaction_notes),
      )
    : observations
  const visiblePackagingTests = query
    ? packagingTests.filter((item) => includesQuery(query, item.product_name, item.test_type, item.notes))
    : packagingTests
  const visibleReorderAnalyses = query
    ? reorderAnalyses.filter((item) => includesQuery(query, item.retailer_name, item.product_name, item.notes))
    : reorderAnalyses

  return <div className="space-y-8">
    <div><h1 className="text-2xl font-semibold">Product Validation</h1><p className="mt-1 text-sm text-stone-600">Centralized learning loop for flavor, consumption, packaging, and reorder evidence.</p></div>
    <form className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 sm:flex-row sm:items-end">
      <label className="flex-1 space-y-2 text-sm text-stone-700">
        <span className="block font-medium">Search workspace</span>
        <input
          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
          defaultValue={filters.q ?? ''}
          name="q"
          placeholder="Flavor, product, retailer, tester, or note"
        />
      </label>
      <button className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-medium text-white" type="submit">Apply</button>
    </form>
    <ProductValidationSummaryCards summary={summary} />
    <FlavorComparison flavors={flavors} />
    <WorkspaceSection title="Flavor Iteration"><FlavorVersionForm products={products} /><FlavorVersionTable flavorVersions={visibleFlavorVersions} /></WorkspaceSection>
    <WorkspaceSection title="Consumption Observations"><ConsumptionObservationForm flavorVersions={flavorVersions} /><ConsumptionObservationTable observations={visibleObservations} /></WorkspaceSection>
    <WorkspaceSection title="Packaging Tests"><PackagingTestForm products={products} /><PackagingTestTable tests={visiblePackagingTests} /></WorkspaceSection>
    <WorkspaceSection title="Reorder Analysis"><ReorderAnalysisForm products={products} retailers={retailers} /><ReorderAnalysisTable analyses={visibleReorderAnalyses} /></WorkspaceSection>
  </div>
}

function WorkspaceSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="space-y-4"><h2 className="text-xl font-semibold">{title}</h2>{children}</section>
}

function includesQuery(query: string, ...values: Array<string | null | undefined>) {
  return values.some((value) => value?.toLowerCase().includes(query))
}
