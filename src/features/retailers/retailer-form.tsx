'use client'

import { useActionState } from 'react'
import { createRetailer, updateRetailer, type RetailerActionState } from './actions'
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

  return (
    <form action={formAction} className="grid gap-4 rounded-3xl border border-stone-200 bg-stone-50 p-5 md:grid-cols-2">
      <h2 className="md:col-span-2 text-lg font-semibold text-stone-950">
        {retailer ? 'Edit retailer' : 'Add retailer'}
      </h2>
      <Field label="Shop name" name="shop_name" defaultValue={retailer?.shop_name} errors={state.status === 'error' ? state.fieldErrors?.shop_name : undefined} />
      <Field label="Owner name" name="owner_name" defaultValue={retailer?.owner_name} errors={state.status === 'error' ? state.fieldErrors?.owner_name : undefined} />
      <Field label="Phone" name="phone" defaultValue={retailer?.phone} errors={state.status === 'error' ? state.fieldErrors?.phone : undefined} />
      <Field label="Location" name="location" defaultValue={retailer?.location} errors={state.status === 'error' ? state.fieldErrors?.location : undefined} />
      <label className="space-y-2 text-sm text-stone-700">
        <span className="block font-medium">Shop type</span>
        <select className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-950" defaultValue={retailer?.shop_type ?? 'kirana'} name="shop_type">
          <option value="kirana">Kirana</option>
          <option value="wholesaler">Wholesaler</option>
          <option value="modern_trade">Modern trade</option>
          <option value="canteen">Canteen</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label className="space-y-2 text-sm text-stone-700">
        <span className="block font-medium">Status</span>
        <select className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-950" defaultValue={retailer?.status ?? 'active'} name="status">
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="blocked">Blocked</option>
        </select>
      </label>
      <label className="space-y-2 text-sm text-stone-700 md:col-span-2">
        <span className="block font-medium">Notes</span>
        <textarea className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-950" defaultValue={retailer?.notes ?? ''} name="notes" rows={3} />
      </label>
      {state.status !== 'idle' ? (
        <p className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>
          {state.message}
        </p>
      ) : null}
      <div className="md:col-span-2">
        <button disabled={isPending} className="rounded-xl bg-stone-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-800 disabled:bg-stone-500" type="submit">
          {retailer ? 'Save retailer' : 'Create retailer'}
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  name,
  errors,
  ...props
}: {
  label: string
  name: string
  errors?: string[]
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="space-y-2 text-sm text-stone-700">
      <span className="block font-medium">{label}</span>
      <input className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-950" name={name} required {...props} />
      {errors?.[0] ? <span className="block text-xs text-red-700">{errors[0]}</span> : null}
    </label>
  )
}
