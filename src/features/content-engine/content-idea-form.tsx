'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createContentIdea, updateContentIdea, type ContentIdeaActionState } from './actions'
import type { ContentIdea } from './types'
const initial:ContentIdeaActionState={status:'idle'}
export function ContentIdeaForm({idea}:{idea?:ContentIdea}){const [state,action,pending]=useActionState(idea?updateContentIdea.bind(null,idea.id):createContentIdea,initial); return <Card className="p-5"><form action={action} className="grid gap-4 md:grid-cols-2"><h2 className="md:col-span-2 text-lg font-semibold">{idea?'Edit content idea':'Add content idea'}</h2><F label="Title" name="title" defaultValue={idea?.title}/><F label="Platform" name="platform" defaultValue={idea?.platform}/><F label="Content type" name="content_type" defaultValue={idea?.content_type}/><label className="space-y-2 text-sm"><span>Status</span><Select name="status" defaultValue={idea?.status??'idea'}>{['idea','drafted','approved','posted'].map(v=><option key={v} value={v}>{v}</option>)}</Select></label><F label="Scheduled date" name="scheduled_date" type="date" defaultValue={idea?.scheduled_date??''}/><label className="space-y-2 text-sm md:col-span-2"><span>Hook</span><Textarea name="hook" defaultValue={idea?.hook??''}/></label><label className="space-y-2 text-sm md:col-span-2"><span>Caption</span><Textarea name="caption" defaultValue={idea?.caption??''}/></label><label className="space-y-2 text-sm md:col-span-2"><span>Notes</span><Textarea name="notes" defaultValue={idea?.notes??''}/></label>{state.status!=='idle'?<p className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm ${state.status==='error'?'border-red-200 bg-red-50 text-red-700':'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status==='error'?'alert':'status'}>{state.message}</p>:null}<div className="md:col-span-2"><Button disabled={pending}>{idea?'Save content idea':'Create content idea'}</Button></div></form></Card>}
function F({label,...props}:React.InputHTMLAttributes<HTMLInputElement>&{label:string}){return <label className="space-y-2 text-sm"><span>{label}</span><Input {...props}/></label>}
