'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createInventoryMovement, type InventoryActionState } from './actions'
import type { Batch, InventoryProductOption } from './types'
const initialState: InventoryActionState = { status: 'idle' }

export function MovementForm({ products, batches }: { products: InventoryProductOption[]; batches: Batch[] }) {
  const [state, action, pending] = useActionState(createInventoryMovement, initialState)
  return (
    <Card className="p-5">
      <form action={action} className="grid gap-4 md:grid-cols-2">
        <h2 className="md:col-span-2 text-lg font-semibold">Record movement</h2>
        <label className="space-y-2 text-sm"><span className="block font-medium">Product</span><Select name="product_id">{products.map((p) => <option key={p.id} value={p.id}>{p.sku} · {p.name}</option>)}</Select></label>
        <label className="space-y-2 text-sm"><span className="block font-medium">Batch</span><Select name="batch_id">{batches.map((b) => <option key={b.id} value={b.id}>{b.batch_code}</option>)}</Select></label>
        <label className="space-y-2 text-sm"><span className="block font-medium">Movement type</span><Select name="movement_type"><option value="production">Production</option><option value="dispatch">Dispatch</option><option value="return">Return</option><option value="damage">Damage</option><option value="adjustment">Adjustment</option></Select></label>
        <Field name="quantity" label="Quantity" type="number" />
        <Field name="source" label="Source" />
        <Field name="destination" label="Destination" />
        <label className="space-y-2 text-sm md:col-span-2"><span className="block font-medium">Notes</span><Textarea name="notes" rows={3} /></label>
        {state.status !== 'idle' ? <p className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</p> : null}
        <div className="md:col-span-2"><Button disabled={pending} type="submit">Record movement</Button></div>
      </form>
    </Card>
  )
}
function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="space-y-2 text-sm"><span className="block font-medium">{props.label}</span><Input required {...props} /></label>
}
