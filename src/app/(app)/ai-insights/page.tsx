import { AiInsightForm } from '@/features/ai-insights/ai-insight-form'
import { AiInsightTable } from '@/features/ai-insights/ai-insight-table'
import { listAiInsights } from '@/features/ai-insights/queries'
import type { InsightPriority } from '@/features/ai-insights/types'
export default async function AiInsightsPage({searchParams}:{searchParams:Promise<{priority?:InsightPriority}>}){const {priority}=await searchParams; const insights=await listAiInsights(priority); return <div className="space-y-6"><h1 className="text-2xl font-semibold">AI Insights</h1><p className="text-sm text-stone-600">Manually entered for now. AI automation can be added later.</p><div className="flex gap-2 text-sm">{['low','medium','high'].map(v=><a key={v} href={`/ai-insights?priority=${v}`} className="rounded-xl border px-3 py-2">{v}</a>)}</div><AiInsightForm/><AiInsightTable insights={insights}/></div>}
