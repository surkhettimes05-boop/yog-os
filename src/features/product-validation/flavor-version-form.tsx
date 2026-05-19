'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { Product } from '@/features/products/types'
import { createFlavorVersion, type ProductValidationActionState } from './actions'

const initialState: ProductValidationActionState = { status: 'idle' }

export function FlavorVersionForm({ products }: { products: Product[] }) {
  const [state, action, pending] = useActionState(createFlavorVersion, initialState)
  return <FormCard title="Add flavor version" action={action} pending={pending} state={state}>
    <SelectField name="product_id" label="Product" options={products.map((product) => ({ value: product.id, label: product.name }))} />
    <Field name="version_name" label="Version name" />
    <Field name="spice_level" label="Spice level" type="number" min={1} max={5} />
    <Field name="crunch_level" label="Crunch level" type="number" min={1} max={5} />
    <Field name="salt_level" label="Salt level" type="number" min={1} max={5} />
    <Field name="timur_intensity" label="Timur intensity" type="number" min={0} max={5} />
    <NotesField />
  </FormCard>
}

export function FormCard({ title, children, action, pending, state }: { title: string; children: React.ReactNode; action: (payload: FormData) => void; pending: boolean; state: ProductValidationActionState }) {
  return <Card className="p-5"><form action={action} className="grid gap-4 md:grid-cols-2"><h3 className="text-lg font-semibold md:col-span-2">{title}</h3>{children}{state.status !== 'idle' ? <p className={`text-sm md:col-span-2 rounded-xl border px-3 py-2 ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</p> : null}<div className="md:col-span-2"><Button disabled={pending}>Save</Button></div></form></Card>
}

export function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...rest } = props
  return <label className="space-y-2 text-sm text-stone-700"><span className="block font-medium">{label}</span><Input required {...rest} /></label>
}

export function SelectField({ name, label, options }: { name: string; label: string; options: { value: string; label: string }[] }) {
  return <label className="space-y-2 text-sm text-stone-700"><span className="block font-medium">{label}</span><Select name={name} required defaultValue=""><option value="" disabled>Select</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</Select></label>
}

export function BooleanField({ name, label }: { name: string; label: string }) {
  return <SelectField name={name} label={label} options={[{ value: 'true', label: 'Yes' }, { value: 'false', label: 'No' }]} />
}

export function NotesField({ name = 'notes', label = 'Notes' }: { name?: string; label?: string }) {
  return <label className="space-y-2 text-sm text-stone-700 md:col-span-2"><span className="block font-medium">{label}</span><Textarea name={name} rows={3} /></label>
}
