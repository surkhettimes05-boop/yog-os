import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { AiInsight, InsightPriority } from './types'

const insightPriorities = ['low', 'medium', 'high'] satisfies InsightPriority[]

export async function listAiInsights(priority?: string): Promise<AiInsight[]> {
  const supabase = await createClient()
  let query = supabase
    .from('ai_insights')
    .select('id, insight_type, title, summary, recommendation, priority, source_module, archived_at')
    .is('archived_at', null)
    .order('created_at', { ascending: false })

  if (isInsightPriority(priority)) query = query.eq('priority', priority)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as AiInsight[]
}

function isInsightPriority(value: string | undefined): value is InsightPriority {
  return insightPriorities.includes(value as InsightPriority)
}
