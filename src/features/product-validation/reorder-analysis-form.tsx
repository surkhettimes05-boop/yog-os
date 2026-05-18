'use client'

import { useActionState } from 'react'
import type { Product } from '@/features/products/types'
import type { Retailer } from '@/features/retailers/types'
import { createReorderAnalysis, type ProductValidationActionState } from './actions'
import { Field, FormCard, NotesField, SelectField } from './flavor-version-form'

const initialState: ProductValidationActionState = { status: 'idle' }

export function ReorderAnalysisForm({ products, retailers }: { products: Product[]; retailers: Retailer[] }) {
  const [state, action, pending] = useActionState(createReorderAnalysis, initialState)
  return <FormCard title="Add reorder analysis" action={action} pending={pending} state={state}>
    <SelectField name="retailer_id" label="Retailer" options={retailers.map((retailer) => ({ value: retailer.id, label: retailer.shop_name }))} />
    <SelectField name="product_id" label="Product" options={products.map((product) => ({ value: product.id, label: product.name }))} />
    <Field name="days_to_reorder" label="Days to reorder" type="number" min={0} />
    <Field name="reorder_count" label="Reorder count" type="number" min={0} />
    <Field name="payment_delay" label="Payment delay" type="number" min={0} />
    <NotesField />
  </FormCard>
}
