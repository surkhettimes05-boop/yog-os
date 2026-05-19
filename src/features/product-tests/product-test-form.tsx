'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createProductTest, updateProductTest, type ProductTestActionState } from './actions'
import type { Product } from '@/features/products/types'
import type { ProductTest } from './types'

const initialState: ProductTestActionState = { status: 'idle' }

export function ProductTestForm({ products, test }: { products: Product[]; test?: ProductTest }) {
  const defaultAction = test ? updateProductTest.bind(null, test.id) : createProductTest
  const [state, action, pending] = useActionState(defaultAction, initialState)
  return (
    <Card className="p-5">
      <form action={action} className="grid gap-4 md:grid-cols-2">
        <h2 className="md:col-span-2 text-lg font-semibold">{test ? 'Edit product test' : 'Add product test'}</h2>
        <LabeledInput label="Tester name" name="tester_name" defaultValue={test?.tester_name} />
        <LabeledInput label="Age group" name="age_group" defaultValue={test?.age_group} />
        <label className="space-y-2 text-sm text-stone-700">
          <span className="block font-medium">Product</span>
          <Select name="product_id" required defaultValue={test?.product_id ?? ''}>
            <option value="" disabled>Select product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>{product.name}</option>
            ))}
          </Select>
        </label>
        <LabeledInput label="Version name" name="version_name" defaultValue={test?.version_name} />
        <LabeledInput label="Taste score" name="taste_score" type="number" min={1} max={5} defaultValue={test?.taste_score} />
        <LabeledInput label="Crunch score" name="crunch_score" type="number" min={1} max={5} defaultValue={test?.crunch_score} />
        <LabeledInput label="Spice score" name="spice_score" type="number" min={1} max={5} defaultValue={test?.spice_score} />
        <label className="space-y-2 text-sm text-stone-700">
          <span className="block font-medium">Would buy again</span>
          <Select name="would_buy_again" defaultValue={String(test?.would_buy_again ?? true)}>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </Select>
        </label>
        <label className="space-y-2 text-sm text-stone-700 md:col-span-2">
          <span className="block font-medium">Comments</span>
          <Textarea name="comments" rows={3} defaultValue={test?.comments ?? ''} />
        </label>
        {state.status !== 'idle' ? (
          <p className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>
            {state.message}
          </p>
        ) : null}
        <div className="md:col-span-2"><Button disabled={pending}>{test ? 'Save product test' : 'Create product test'}</Button></div>
      </form>
    </Card>
  )
}

function LabeledInput(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...rest } = props
  return (
    <label className="space-y-2 text-sm text-stone-700">
      <span className="block font-medium">{label}</span>
      <Input required {...rest} />
    </label>
  )
}
