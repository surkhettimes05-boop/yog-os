'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createCompetitorReport, type CompetitorReportActionState } from './actions'
import type { CompetitorRetailerOption } from './types'
const initialState: CompetitorReportActionState = { status: 'idle' }

export function CompetitorReportForm({ retailers }: { retailers: CompetitorRetailerOption[] }) {
  const [state, action, pending] = useActionState(createCompetitorReport, initialState)
  return <Card className="p-5"><form action={action} className="grid gap-4 md:grid-cols-2"><h2 className="md:col-span-2 text-lg font-semibold">Record competitor report</h2><label className="space-y-2 text-sm"><span className="block font-medium">Retailer</span><Select name="retailer_id">{retailers.map((r) => <option key={r.id} value={r.id}>{r.shop_name}</option>)}</Select></label><Field name="competitor_brand" label="Competitor brand" /><Field name="product_name" label="Product name" /><Field name="price" label="Price" type="number" step="0.01" /><label className="space-y-2 text-sm"><span className="block font-medium">Shelf visibility</span><Select name="shelf_visibility"><option value="eye_level">Eye level</option><option value="mid_shelf">Mid shelf</option><option value="low_shelf">Low shelf</option><option value="not_visible">Not visible</option></Select></label><label className="space-y-2 text-sm md:col-span-2"><span className="block font-medium">Retailer feedback</span><Textarea name="retailer_feedback" rows={3} /></label><label className="space-y-2 text-sm md:col-span-2"><span className="block font-medium">Notes</span><Textarea name="notes" rows={3} /></label>{state.status !== 'idle' ? <p className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</p> : null}<div className="md:col-span-2"><Button disabled={pending} type="submit">Save report</Button></div></form></Card>
}
function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="space-y-2 text-sm"><span className="block font-medium">{props.label}</span><Input required {...props} /></label>
}
