import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { FlavorPerformanceSummary } from './types'

export function FlavorComparison({ flavors }: { flavors: FlavorPerformanceSummary[] }) {
  return <Card className="overflow-hidden"><div className="border-b border-stone-200 p-5"><h2 className="text-lg font-semibold">Flavor comparison</h2><p className="mt-1 text-sm text-stone-600">Operational comparison of repeat intent and product-test signals.</p></div>{flavors.length === 0 ? <p className="p-5 text-sm text-stone-600">No flavor comparisons yet.</p> : <table className="w-full text-left text-sm"><thead className="border-b border-stone-200 text-stone-600"><tr><th className="px-4 py-3">Flavor</th><th className="px-4 py-3">Taste / crunch</th><th className="px-4 py-3">Repeat intent</th><th className="px-4 py-3">Finished pack</th><th className="px-4 py-3">Complaints</th></tr></thead><tbody>{flavors.map((flavor, index) => <tr className="border-b border-stone-100 last:border-0" key={flavor.flavor_version_id}><td className="px-4 py-3"><p className="font-medium">{flavor.version_name}</p><p className="text-stone-600">{flavor.product_name}</p></td><td className="px-4 py-3">{formatScore(flavor.average_taste_score)} / {formatScore(flavor.average_crunch_score)}</td><td className="px-4 py-3"><span>{flavor.repeat_intent_percentage.toFixed(0)}%</span>{index === 0 ? <Badge className="ml-2" tone="success">Leader</Badge> : null}</td><td className="px-4 py-3">{flavor.finished_pack_percentage.toFixed(0)}%</td><td className="px-4 py-3">{flavor.complaint_count}</td></tr>)}</tbody></table>}</Card>
}

function formatScore(score: number | null) {
  return score === null ? '—' : score.toFixed(1)
}
