'use client'

import { useActionState, useId } from 'react'
import { createRetailer, updateRetailer, type RetailerActionState } from './actions'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { Retailer } from './types'

type RetailerFormAction = (
  previousState: RetailerActionState,
  formData: FormData,
) => Promise<RetailerActionState>

const initialRetailerActionState: RetailerActionState = { status: 'idle' }

export function RetailerForm({
  retailer,
  action,
}: {
  retailer?: Retailer
  action?: RetailerFormAction
}) {
  const defaultAction = retailer ? updateRetailer.bind(null, retailer.id) : createRetailer
  const [state, formAction, isPending] = useActionState(
    action ?? defaultAction,
    initialRetailerActionState,
  )
  const formId = useId()
  const shopTypeId = `${formId}-shop_type`
  const statusId = `${formId}-status`
  const notesId = `${formId}-notes`
  const shopTypeErrorId = state.status === 'error' && state.fieldErrors?.shop_type?.[0] ? `${shopTypeId}-error` : undefined
  const statusErrorId = state.status === 'error' && state.fieldErrors?.status?.[0] ? `${statusId}-error` : undefined
  const notesErrorId = state.status === 'error' && state.fieldErrors?.notes?.[0] ? `${notesId}-error` : undefined

  return (
    <Card className="p-5">
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
      <h2 className="md:col-span-2 text-lg font-semibold text-stone-950">
        {retailer ? 'Edit retailer' : 'Add retailer'}
      </h2>
      <Field idPrefix={formId} label="Shop name" name="shop_name" defaultValue={retailer?.shop_name} errors={state.status === 'error' ? state.fieldErrors?.shop_name : undefined} />
      <Field idPrefix={formId} label="Owner name" name="owner_name" defaultValue={retailer?.owner_name} errors={state.status === 'error' ? state.fieldErrors?.owner_name : undefined} />
      <Field idPrefix={formId} label="Phone" name="phone" defaultValue={retailer?.phone} errors={state.status === 'error' ? state.fieldErrors?.phone : undefined} />
      <Field idPrefix={formId} label="Location" name="location" defaultValue={retailer?.location} errors={state.status === 'error' ? state.fieldErrors?.location : undefined} />
      <label className="space-y-2 text-sm text-stone-700" htmlFor={shopTypeId}>
        <span className="block font-medium">Shop type</span>
        <Select
          aria-describedby={shopTypeErrorId}
          aria-invalid={Boolean(shopTypeErrorId)}
          defaultValue={retailer?.shop_type ?? 'kirana'}
          id={shopTypeId}
          name="shop_type"
        >
          <option value="kirana">Kirana</option>
          <option value="wholesaler">Wholesaler</option>
          <option value="modern_trade">Modern trade</option>
          <option value="canteen">Canteen</option>
          <option value="other">Other</option>
        </Select>
        {shopTypeErrorId ? <span className="block text-xs text-red-700" id={shopTypeErrorId}>{state.status === 'error' ? state.fieldErrors?.shop_type?.[0] : null}</span> : null}
      </label>
      <label className="space-y-2 text-sm text-stone-700" htmlFor={statusId}>
        <span className="block font-medium">Status</span>
        <Select
          aria-describedby={statusErrorId}
          aria-invalid={Boolean(statusErrorId)}
          defaultValue={retailer?.status ?? 'active'}
          id={statusId}
          name="status"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="blocked">Blocked</option>
        </Select>
        {statusErrorId ? <span className="block text-xs text-red-700" id={statusErrorId}>{state.status === 'error' ? state.fieldErrors?.status?.[0] : null}</span> : null}
      </label>
      <label className="space-y-2 text-sm text-stone-700 md:col-span-2" htmlFor={notesId}>
        <span className="block font-medium">Notes</span>
        <Textarea
          aria-describedby={notesErrorId}
          aria-invalid={Boolean(notesErrorId)}
          defaultValue={retailer?.notes ?? ''}
          id={notesId}
          name="notes"
          rows={3}
        />
        {notesErrorId ? <span className="block text-xs text-red-700" id={notesErrorId}>{state.status === 'error' ? state.fieldErrors?.notes?.[0] : null}</span> : null}
      </label>
      {state.status !== 'idle' ? (
        <p className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>
          {state.message}
        </p>
      ) : null}
      <div className="md:col-span-2">
        <Button disabled={isPending} type="submit">
          {retailer ? 'Save retailer' : 'Create retailer'}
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
      <Input aria-describedby={errorId} aria-invalid={Boolean(errorId)} id={controlId} name={name} required {...props} />
      {errors?.[0] ? <span className="block text-xs text-red-700" id={errorId}>{errors[0]}</span> : null}
    </label>
  )
}
