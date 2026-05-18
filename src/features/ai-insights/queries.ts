import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { AiInsight, InsightPriority } from './types'
export async function listAiInsights(priority?:InsightPriority):Promise<AiInsight[]>{const s=await createClient(); let q=s.from('ai_insights').select('id, insight_type, title, summary, recommendation, priority, source_module, archived_at').is('archived_at',null).order('created_at',{ascending:false}); if(priority)q=q.eq('priority',priority); const {data,error}=await q; if(error)throw new Error(error.message); return (data??[]) as AiInsight[]}
