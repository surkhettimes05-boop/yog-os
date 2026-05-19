'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createAiInsight, updateAiInsight, type AiInsightActionState } from './actions'
import type { AiInsight } from './types'
const initial:AiInsightActionState={status:'idle'}
export function AiInsightForm({insight}:{insight?:AiInsight}){const [state,action,pending]=useActionState(insight?updateAiInsight.bind(null,insight.id):createAiInsight,initial); return <Card className="p-5"><form action={action} className="grid gap-4 md:grid-cols-2"><h2 className="md:col-span-2 text-lg font-semibold">{insight?'Edit insight':'Create insight'}</h2><F label="Insight type" name="insight_type" defaultValue={insight?.insight_type}/><F label="Title" name="title" defaultValue={insight?.title}/><label className="space-y-2 text-sm md:col-span-2"><span>Summary</span><Textarea name="summary" defaultValue={insight?.summary}/></label><label className="space-y-2 text-sm md:col-span-2"><span>Recommendation</span><Textarea name="recommendation" defaultValue={insight?.recommendation??''}/></label><label className="space-y-2 text-sm"><span>Priority</span><Select name="priority" defaultValue={insight?.priority??'medium'}>{['low','medium','high'].map(v=><option key={v} value={v}>{v}</option>)}</Select></label><F label="Source module" name="source_module" defaultValue={insight?.source_module}/>{state.status!=='idle'?<p className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm ${state.status==='error'?'border-red-200 bg-red-50 text-red-700':'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status==='error'?'alert':'status'}>{state.message}</p>:null}<div className="md:col-span-2"><Button disabled={pending}>{insight?'Save insight':'Create insight'}</Button></div></form></Card>}
function F({label,...props}:React.InputHTMLAttributes<HTMLInputElement>&{label:string}){return <label className="space-y-2 text-sm"><span>{label}</span><Input {...props}/></label>}
