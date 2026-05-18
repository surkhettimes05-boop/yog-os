import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { PackagingTestRecentRow } from './types'

export function PackagingTestTable({ tests }: { tests: PackagingTestRecentRow[] }) {
  if (tests.length === 0) return <Card className="p-5 text-sm text-stone-600">No packaging tests yet.</Card>
  return <Card className="overflow-hidden"><table className="w-full text-left text-sm"><thead className="border-b border-stone-200 text-stone-600"><tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Test</th><th className="px-4 py-3">Issues</th><th className="px-4 py-3">Visibility</th></tr></thead><tbody>{tests.map((test) => <tr className="border-b border-stone-100 last:border-0" key={test.id}><td className="px-4 py-3">{test.product_name}</td><td className="px-4 py-3">{test.test_type}</td><td className="px-4 py-3 space-x-2">{test.damage_found ? <Badge tone="warning">Damage</Badge> : null}{test.moisture_issue ? <Badge tone="critical">Moisture</Badge> : null}{!test.damage_found && !test.moisture_issue ? <Badge tone="success">Clear</Badge> : null}</td><td className="px-4 py-3">{test.shelf_visibility_score}/5</td></tr>)}</tbody></table></Card>
}
