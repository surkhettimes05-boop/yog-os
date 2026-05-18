import { BatchForm } from '@/features/inventory/batch-form'
import { BatchTable } from '@/features/inventory/batch-table'
import { MovementForm } from '@/features/inventory/movement-form'
import { MovementTable } from '@/features/inventory/movement-table'
import { listBatches, listInventoryMovements, listInventoryProducts } from '@/features/inventory/queries'

export default async function InventoryPage() {
  const [products, batches, movements] = await Promise.all([
    listInventoryProducts(),
    listBatches(),
    listInventoryMovements(),
  ])
  return <section className="space-y-6"><div><h1 className="text-2xl font-semibold">Inventory</h1><p className="mt-1 text-sm text-stone-600">Track batches and record explicit inventory movements.</p></div><div className="grid gap-6 xl:grid-cols-2"><BatchForm products={products} /><MovementForm products={products} batches={batches} /></div><div className="grid gap-6 xl:grid-cols-2"><BatchTable batches={batches} /><MovementTable movements={movements} /></div></section>
}
