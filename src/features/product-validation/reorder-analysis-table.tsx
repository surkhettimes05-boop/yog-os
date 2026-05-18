import { Card } from '@/components/ui/card'
import type { ReorderAnalysisRecentRow } from './types'

export function ReorderAnalysisTable({ analyses }: { analyses: ReorderAnalysisRecentRow[] }) {
  if (analyses.length === 0) return <Card className="p-5 text-sm text-stone-600">No reorder analysis yet.</Card>
  return <Card className="overflow-hidden"><table className="w-full text-left text-sm"><thead className="border-b border-stone-200 text-stone-600"><tr><th className="px-4 py-3">Retailer</th><th className="px-4 py-3">Product</th><th className="px-4 py-3">Reorder</th><th className="px-4 py-3">Payment delay</th></tr></thead><tbody>{analyses.map((analysis) => <tr className="border-b border-stone-100 last:border-0" key={analysis.id}><td className="px-4 py-3">{analysis.retailer_name}</td><td className="px-4 py-3">{analysis.product_name}</td><td className="px-4 py-3">{analysis.days_to_reorder} days · {analysis.reorder_count} repeats</td><td className="px-4 py-3">{analysis.payment_delay} days</td></tr>)}</tbody></table></Card>
}
