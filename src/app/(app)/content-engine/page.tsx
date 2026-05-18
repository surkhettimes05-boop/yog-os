import { ContentIdeaForm } from '@/features/content-engine/content-idea-form'
import { ContentIdeaTable } from '@/features/content-engine/content-idea-table'
import { listContentIdeas } from '@/features/content-engine/queries'
import type { ContentIdeaStatus } from '@/features/content-engine/types'
export default async function ContentEnginePage({searchParams}:{searchParams:Promise<{status?:ContentIdeaStatus}>}){const {status}=await searchParams; const ideas=await listContentIdeas(status); return <div className="space-y-6"><h1 className="text-2xl font-semibold">Content Engine</h1><div className="flex gap-2 text-sm">{['idea','drafted','approved','posted'].map(v=><a key={v} href={`/content-engine?status=${v}`} className="rounded-xl border px-3 py-2">{v}</a>)}</div><ContentIdeaForm/><ContentIdeaTable ideas={ideas}/></div>}
