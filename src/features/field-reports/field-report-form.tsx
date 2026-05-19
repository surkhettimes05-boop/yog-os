'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { Retailer } from '@/features/retailers/types'
import { createFieldReport, updateFieldReport, type FieldReportActionState } from './actions'
import type { FieldReport } from './types'

const initialState: FieldReportActionState = { status: 'idle' }

export function FieldReportForm({ retailers, report }: { retailers: Retailer[]; report?: FieldReport }) {
  const defaultAction = report ? updateFieldReport.bind(null, report.id) : createFieldReport
  const [state, action, pending] = useActionState(defaultAction, initialState)
  return <Card className="p-5">
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <h2 className="md:col-span-2 text-lg font-semibold">{report ? 'Edit field report' : 'Add field report'}</h2>
      <label className="space-y-2 text-sm"><span>Retailer</span><Select name="retailer_id" defaultValue={report?.retailer_id ?? ''} required><option value="" disabled>Select retailer</option>{retailers.map((r)=><option key={r.id} value={r.id}>{r.shop_name}</option>)}</Select></label>
      <label className="space-y-2 text-sm"><span>Visit date</span><Input type="date" name="visit_date" defaultValue={report?.visit_date} required /></label>
      <label className="space-y-2 text-sm md:col-span-2"><span>Competitor products seen</span><Textarea name="competitor_products_seen" rows={2} defaultValue={report?.competitor_products_seen ?? ''} /></label>
      <label className="space-y-2 text-sm md:col-span-2"><span>Retailer feedback</span><Textarea name="retailer_feedback" rows={2} defaultValue={report?.retailer_feedback ?? ''} /></label>
      <label className="space-y-2 text-sm"><span>Shelf placement</span><Input name="shelf_placement" defaultValue={report?.shelf_placement ?? ''} /></label>
      <label className="space-y-2 text-sm"><span>Next follow-up date</span><Input type="date" name="next_follow_up_date" defaultValue={report?.next_follow_up_date ?? ''} /></label>
      <label className="space-y-2 text-sm md:col-span-2"><span>Notes</span><Textarea name="notes" rows={3} defaultValue={report?.notes ?? ''} /></label>
      {state.status !== 'idle' ? (
        <p className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>
          {state.message}
        </p>
      ) : null}
      <div className="md:col-span-2"><Button disabled={pending}>{report ? 'Save field report' : 'Create field report'}</Button></div>
    </form>
  </Card>
}
