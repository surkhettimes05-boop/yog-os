import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { ContentIdea, ContentIdeaStatus } from './types'

const contentIdeaStatuses = ['idea', 'drafted', 'approved', 'posted'] satisfies ContentIdeaStatus[]

export async function listContentIdeas(status?: string): Promise<ContentIdea[]> {
  const supabase = await createClient()
  let query = supabase
    .from('content_ideas')
    .select('id, title, platform, content_type, hook, caption, status, scheduled_date, notes, archived_at')
    .is('archived_at', null)
    .order('created_at', { ascending: false })

  if (isContentIdeaStatus(status)) query = query.eq('status', status)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as ContentIdea[]
}

function isContentIdeaStatus(value: string | undefined): value is ContentIdeaStatus {
  return contentIdeaStatuses.includes(value as ContentIdeaStatus)
}
