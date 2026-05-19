import { Card } from '@/components/ui/card'
import type { InventoryMovement } from './types'
export function MovementTable({ movements }: { movements: InventoryMovement[] }) {
  return <Card className="p-5"><h2 className="text-lg font-semibold">Recent movements</h2><div className="mt-4 space-y-3">{movements.map((movement) => <div key={movement.id} className="rounded-xl border border-stone-200 p-3 text-sm"><p className="font-medium capitalize">{movement.movement_type}</p><p>{movement.products.name} · {movement.batches.batch_code}</p><p>{movement.quantity} units</p></div>)}</div></Card>
}
