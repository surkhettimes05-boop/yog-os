import { Card } from '@/components/ui/card'
import type { OperationsValidationSummary } from './queries'

export function ValidationSignals({
  summary,
}: {
  summary: OperationsValidationSummary
}) {
  return (
    <Card as="section" className="space-y-4 p-5">
      <div>
        <h2 className="text-lg font-semibold text-stone-950">Validation summary</h2>
        <p className="text-sm text-stone-600">
          Repeat-purchase and product-learning signals worth operator attention.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <p className="text-sm text-stone-600">Best performing flavor</p>
          <p className="mt-1 font-semibold text-stone-950">
            {summary.bestPerformingFlavor ?? '—'}
          </p>
          <p className="text-sm text-stone-600">Repeat-consumption leader</p>
        </div>
        <div>
          <p className="text-sm text-stone-600">Fastest reorder product</p>
          <p className="mt-1 font-semibold text-stone-950">
            {summary.fastestReorderProduct ?? '—'}
          </p>
          <p className="text-sm text-stone-600">{summary.packagingIssueCount} packaging issue signals</p>
        </div>
        <div>
          <p className="text-sm text-stone-600">Strongest repeat retailer</p>
          <p className="mt-1 font-semibold text-stone-950">
            {summary.strongestRepeatRetailer ?? '—'}
          </p>
          <p className="text-sm text-stone-600">Highest repeat-purchase signal</p>
        </div>
      </div>
    </Card>
  )
}
