'use client'

import { useActionState, useId } from 'react'
import {
  createProduct,
  updateProduct,
  type ProductActionState,
} from './actions'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { Product } from './types'

type ProductFormAction = (
  previousState: ProductActionState,
  formData: FormData,
) => Promise<ProductActionState>

const initialProductActionState: ProductActionState = { status: 'idle' }

export function ProductForm({
  product,
  action,
}: {
  product?: Product
  action?: ProductFormAction
}) {
  const defaultAction = product ? updateProduct.bind(null, product.id) : createProduct
  const [state, formAction, isPending] = useActionState(
    action ?? defaultAction,
    initialProductActionState,
  )
  const formId = useId()
  const statusId = `${formId}-status`
  const statusErrorId =
    state.status === 'error' && state.fieldErrors?.status?.[0]
      ? `${statusId}-error`
      : undefined

  return (
    <Card className="p-5">
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
      <h2 className="md:col-span-2 text-lg font-semibold text-stone-950">
        {product ? 'Edit product' : 'Add product'}
      </h2>
      <Field idPrefix={formId} label="Name" name="name" defaultValue={product?.name} errors={state.status === 'error' ? state.fieldErrors?.name : undefined} />
      <Field idPrefix={formId} label="SKU" name="sku" defaultValue={product?.sku} errors={state.status === 'error' ? state.fieldErrors?.sku : undefined} />
      <Field idPrefix={formId} label="Flavor" name="flavor" defaultValue={product?.flavor} errors={state.status === 'error' ? state.fieldErrors?.flavor : undefined} />
      <Field idPrefix={formId} label="Pack size" name="pack_size" defaultValue={product?.pack_size} errors={state.status === 'error' ? state.fieldErrors?.pack_size : undefined} />
      <Field idPrefix={formId} label="MRP" name="mrp" type="number" step="0.01" defaultValue={product?.mrp} errors={state.status === 'error' ? state.fieldErrors?.mrp : undefined} />
      <Field idPrefix={formId} label="Cost price" name="cost_price" type="number" step="0.01" defaultValue={product?.cost_price} errors={state.status === 'error' ? state.fieldErrors?.cost_price : undefined} />
      <Field idPrefix={formId} label="Selling price" name="selling_price" type="number" step="0.01" defaultValue={product?.selling_price} errors={state.status === 'error' ? state.fieldErrors?.selling_price : undefined} />
      <div className="space-y-2">
        <Field
          label="Stock quantity"
          idPrefix={formId}
          name="stock_quantity"
          type="number"
          defaultValue={product?.stock_quantity ?? 0}
          readOnly={Boolean(product)}
          errors={state.status === 'error' ? state.fieldErrors?.stock_quantity : undefined}
        />
        {product ? <p className="text-xs text-stone-500">Managed by inventory transactions after creation.</p> : null}
      </div>
      <Field
        label="Low stock threshold"
        idPrefix={formId}
        name="low_stock_threshold"
        type="number"
        defaultValue={product?.low_stock_threshold ?? 0}
        errors={state.status === 'error' ? state.fieldErrors?.low_stock_threshold : undefined}
      />
      <label className="space-y-2 text-sm text-stone-700" htmlFor={statusId}>
        <span className="block font-medium">Status</span>
        <Select
          aria-describedby={statusErrorId}
          aria-invalid={Boolean(statusErrorId)}
          defaultValue={product?.status ?? 'active'}
          id={statusId}
          name="status"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
        {statusErrorId ? <span className="block text-xs text-red-700" id={statusErrorId}>{state.status === 'error' ? state.fieldErrors?.status?.[0] : null}</span> : null}
      </label>
      {state.status !== 'idle' ? (
        <p
          className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm ${
            state.status === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
          role={state.status === 'error' ? 'alert' : 'status'}
        >
          {state.message}
        </p>
      ) : null}
      <div className="md:col-span-2">
        <Button disabled={isPending} type="submit">
          {product ? 'Save product' : 'Create product'}
        </Button>
      </div>
    </form>
    </Card>
  )
}

function Field({
  label,
  idPrefix,
  name,
  errors,
  ...props
}: {
  label: string
  idPrefix: string
  name: string
  errors?: string[]
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const controlId = `${idPrefix}-${name}`
  const errorId = errors?.[0] ? `${controlId}-error` : undefined

  return (
    <label className="space-y-2 text-sm text-stone-700" htmlFor={controlId}>
      <span className="block font-medium">{label}</span>
      <Input
        aria-describedby={errorId}
        aria-invalid={Boolean(errorId)}
        id={controlId}
        min={props.type === 'number' ? 0 : undefined}
        name={name}
        required
        {...props}
      />
      {errors?.[0] ? <span className="block text-xs text-red-700" id={errorId}>{errors[0]}</span> : null}
    </label>
  )
}
