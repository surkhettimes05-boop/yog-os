'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { createBatch, type InventoryActionState } from './actions'
import type { InventoryProductOption } from './types'

const initialState: InventoryActionState = { status: 'idle' }

export function BatchForm({ products }: { products: InventoryProductOption[] }) {
  const [state, action, pending] = useActionState(createBatch, initialState)
  return (
    <Card className="p-5">
      <form action={action} className="grid gap-4 md:grid-cols-2">
        <h2 className="md:col-span-2 text-lg font-semibold">Create batch</h2>
        <Field name="batch_code" label="Batch code" />
        <label className="space-y-2 text-sm">
          <span className="block font-medium">Product</span>
          <Select name="product_id">
            {products.map((product) => <option key={product.id} value={product.id}>{product.sku} · {product.name}</option>)}
          </Select>
        </label>
        <Field name="production_date" label="Production date" type="date" />
        <Field name="expiry_date" label="Expiry date" type="date" />
        <Field name="quantity_produced" label="Quantity produced" type="number" />
        <Field name="quantity_remaining" label="Quantity remaining" type="number" />
        <Field name="production_cost" label="Production cost" type="number" step="0.01" />
        {state.status !== 'idle' ? <p className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</p> : null}
        <div className="md:col-span-2"><Button disabled={pending} type="submit">Create batch</Button></div>
      </form>
    </Card>
  )
}
function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="space-y-2 text-sm"><span className="block font-medium">{props.label}</span><Input required {...props} /></label>
}
