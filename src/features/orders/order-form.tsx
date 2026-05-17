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

type OrderFormAction = (
  previousState: OrderActionState,
  formData: FormData,
) => Promise<OrderActionState>

const initialOrderActionState: OrderActionState = { status: 'idle' }

export function OrderForm({
  products,
  retailers,
  action,
}: {
  products: Product[]
  retailers: Retailer[]
  action?: OrderFormAction
}) {
  const [items, setItems] = useState<DraftItem[]>(() => [defaultItem(products)])
  const [state, formAction, isPending] = useActionState(
    action ?? createOrder,
    initialOrderActionState,
  )
  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0),
    [items],
  )

  function updateItem(index: number, updates: Partial<DraftItem>) {
    setItems((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...updates } : item)),
    )
  }

  function removeItem(index: number) {
    setItems((current) =>
      current.length === 1 ? current : current.filter((_, itemIndex) => itemIndex !== index),
    )
  }

  function addItem() {
    setItems((current) => {
      const nextProduct = firstAvailableProduct(products, current)
      return nextProduct
        ? [...current, defaultItem([nextProduct])]
        : current
    })
  }

  const fieldErrors = state.status === 'error' ? state.fieldErrors : undefined
  const canAddItem = Boolean(firstAvailableProduct(products, items))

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
        {fieldErrors?.retailer_id?.[0] ? <span className="block text-xs text-red-700">{fieldErrors.retailer_id[0]}</span> : null}
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          errors={fieldErrors?.payment_status}
          label="Payment status"
          name="payment_status"
          options={['unpaid', 'partial', 'paid']}
        />
        <SelectField
          errors={fieldErrors?.delivery_status}
          label="Delivery status"
          name="delivery_status"
          options={['pending', 'confirmed', 'delivered']}
        />
      </div>

      <input name="items" type="hidden" value={JSON.stringify(items)} readOnly />

      <div className="space-y-3">
        {items.map((item, index) => (
          <div className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 md:grid-cols-[1fr_8rem_8rem_auto]" key={index}>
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
                  <option
                    disabled={items.some(
                      (otherItem, otherIndex) =>
                        otherIndex !== index && otherItem.product_id === product.id,
                    )}
                    key={product.id}
                    value={product.id}
                  >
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
            {items.length > 1 ? (
              <button
                aria-label={`Remove item ${index + 1}`}
                className="self-end rounded-xl border border-stone-300 px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
                onClick={() => removeItem(index)}
                type="button"
              >
                Remove
              </button>
            ) : null}
          </div>
        ))}
      </div>
      {fieldErrors?.items?.[0] ? <p className="text-xs text-red-700">{fieldErrors.items[0]}</p> : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
          disabled={!canAddItem}
          onClick={addItem}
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

function firstAvailableProduct(products: Product[], items: DraftItem[]) {
  return products.find((product) => !items.some((item) => item.product_id === product.id))
}

function SelectField({
  label,
  name,
  options,
  errors,
}: {
  label: string
  name: string
  options: string[]
  errors?: string[]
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
      {errors?.[0] ? <span className="block text-xs text-red-700">{errors[0]}</span> : null}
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
