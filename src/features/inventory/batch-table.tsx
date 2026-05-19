import { Card } from '@/components/ui/card'
import type { Batch } from './types'
export function BatchTable({ batches }: { batches: Batch[] }) {
  return <Card className="p-5"><h2 className="text-lg font-semibold">Batches</h2><div className="mt-4 space-y-3">{batches.map((batch) => <div key={batch.id} className="rounded-xl border border-stone-200 p-3 text-sm"><p className="font-medium">{batch.batch_code}</p><p>{batch.products.name}</p><p>{batch.quantity_remaining} remaining</p></div>)}</div></Card>
}
