import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { ConsumptionObservationRecentRow } from './types'

export function ConsumptionObservationTable({ observations }: { observations: ConsumptionObservationRecentRow[] }) {
  if (observations.length === 0) return <Card className="p-5 text-sm text-stone-600">No consumption observations yet.</Card>
  return <Card className="overflow-hidden"><table className="w-full text-left text-sm"><thead className="border-b border-stone-200 text-stone-600"><tr><th className="px-4 py-3">Tester</th><th className="px-4 py-3">Flavor</th><th className="px-4 py-3">Signals</th><th className="px-4 py-3">Notes</th></tr></thead><tbody>{observations.map((observation) => <tr className="border-b border-stone-100 last:border-0" key={observation.id}><td className="px-4 py-3">{observation.tester_name}</td><td className="px-4 py-3"><p>{observation.product_name}</p><p className="text-stone-600">{observation.flavor_version_name}</p></td><td className="px-4 py-3 space-x-2">{observation.finished_pack ? <Badge tone="success">Finished pack</Badge> : null}{observation.asked_to_buy_again ? <Badge tone="success">Buy again</Badge> : <Badge tone="warning">No repeat ask</Badge>}</td><td className="px-4 py-3">{observation.reaction_notes || '—'}</td></tr>)}</tbody></table></Card>
}
