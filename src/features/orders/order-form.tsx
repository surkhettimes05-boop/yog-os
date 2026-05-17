'use client'

import { useActionState, useMemo, useState } from 'react'
import type { Product } from '@/features/products/types'
import type { Retailer } from '@/features/retailers/types'
import { createOrder, type OrderActionState } from './actions'

type DraftItem = {
  product_id: string
  quantity: number
  unit_price: number
}

const initialOrderActionState: OrderActionState = { status: 'idle' }

export function OrderForm({
  products,
  retailers,
}: {
  products: Product[]
  retailers: Retailer[]
}) {
  const [items, setItems] = useState<DraftItem[]>(() => [defaultItem(products)])
  const [state, formAction, isPending] = useActionState(createOrder, initialOrderActionState)
  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0),
    [items],
  )

  function updateItem(index: number, updates: Partial<DraftItem>) {
    setItems((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...updates } : item)),
    )
  }

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-stone-200 bg-stone-50 p-5">
      <div>
        <h2 className="text-lg font-semibold text-stone-950">Create order</h2>
        <p className="text-sm text-stone-600">Items become immutable after creation.</p>
      </div>

      <label className="block space-y-2 text-sm text-stone-700">
        <span className="block font-medium">Retailer</span>
        <select className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5" name="retailer_id" required>
          {retailers.map((retailer) => (
            <option key={retailer.id} value={retailer.id}>
              {retailer.shop_name}
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <SelectField label="Payment status" name="payment_status" options={['unpaid', 'partial', 'paid']} />
        <SelectField label="Delivery status" name="delivery_status" options={['pending', 'confirmed', 'delivered']} />
      </div>

      <input name="items" type="hidden" value={JSON.stringify(items)} readOnly />

      <div className="space-y-3">
        {items.map((item, index) => (
          <div className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 md:grid-cols-[1fr_8rem_8rem]" key={index}>
            <label className="space-y-2 text-sm text-stone-700">
              <span className="block font-medium">Product</span>
              <select
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
                value={item.product_id}
                onChange={(event) => {
                  const product = products.find((entry) => entry.id === event.target.value)
                  updateItem(index, {
                    product_id: event.target.value,
                    unit_price: product?.selling_price ?? 0,
                  })
                }}
              >
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </label>
            <Field
              label="Quantity"
              min={1}
              value={item.quantity}
              onChange={(event) => updateItem(index, { quantity: Number(event.target.value) })}
            />
            <Field
              label="Unit price"
              min={0}
              step="0.01"
              value={item.unit_price}
              onChange={(event) => updateItem(index, { unit_price: Number(event.target.value) })}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
          onClick={() => setItems((current) => [...current, defaultItem(products)])}
          type="button"
        >
          Add item
        </button>
        <p className="text-sm font-medium text-stone-700">Total: {total}</p>
      </div>

      {state.status !== 'idle' ? (
        <p className={`rounded-xl border px-3 py-2 text-sm ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>
          {state.message}
        </p>
      ) : null}

      <button disabled={isPending || products.length === 0 || retailers.length === 0} className="rounded-xl bg-stone-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-800 disabled:bg-stone-500" type="submit">
        Create order
      </button>
    </form>
  )
}

function defaultItem(products: Product[]): DraftItem {
  return {
    product_id: products[0]?.id ?? '',
    quantity: 1,
    unit_price: products[0]?.selling_price ?? 0,
  }
}

function SelectField({
  label,
  name,
  options,
}: {
  label: string
  name: string
  options: string[]
}) {
  return (
    <label className="space-y-2 text-sm text-stone-700">
      <span className="block font-medium">{label}</span>
      <select className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5" defaultValue={options[0]} name={name}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

function Field(props: {
  label: string
  min: number
  step?: string
  value: number
  onChange: React.ChangeEventHandler<HTMLInputElement>
}) {
  return (
    <label className="space-y-2 text-sm text-stone-700">
      <span className="block font-medium">{props.label}</span>
      <input className="w-full rounded-xl border border-stone-300 px-3 py-2.5" min={props.min} onChange={props.onChange} step={props.step} type="number" value={props.value} />
    </label>
  )
}
