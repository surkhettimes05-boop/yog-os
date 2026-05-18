'use client'

import { useActionState } from 'react'
import type { Product } from '@/features/products/types'
import { createPackagingTest, type ProductValidationActionState } from './actions'
import { BooleanField, Field, FormCard, NotesField, SelectField } from './flavor-version-form'

const initialState: ProductValidationActionState = { status: 'idle' }

export function PackagingTestForm({ products }: { products: Product[] }) {
  const [state, action, pending] = useActionState(createPackagingTest, initialState)
  return <FormCard title="Add packaging test" action={action} pending={pending} state={state}>
    <SelectField name="product_id" label="Product" options={products.map((product) => ({ value: product.id, label: product.name }))} />
    <Field name="test_type" label="Test type" />
    <BooleanField name="damage_found" label="Damage found" />
    <Field name="seal_quality" label="Seal quality" type="number" min={1} max={5} />
    <BooleanField name="moisture_issue" label="Moisture issue" />
    <Field name="shelf_visibility_score" label="Shelf visibility" type="number" min={1} max={5} />
    <NotesField />
  </FormCard>
}
