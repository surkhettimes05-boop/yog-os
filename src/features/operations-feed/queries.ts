import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { OperationsFeedEntry, OperationsFeedFilters } from './types'

const operationsFeedColumns = 'id, category, title, summary, related_module, priority, tags, created_by, created_at'

export async function listOperationsFeedEntries(
  filters: OperationsFeedFilters = {},
): Promise<OperationsFeedEntry[]> {
  const supabase = await createClient()
  let query = supabase.from('operations_feed').select(operationsFeedColumns)

  if (filters.category) query = query.eq('category', filters.category)
  if (filters.priority) query = query.eq('priority', filters.priority)

  const keyword = filters.q?.trim()
  if (keyword) {
    const pattern = `%${keyword}%`
    query = query.or(
      `title.ilike.${pattern},summary.ilike.${pattern},related_module.ilike.${pattern},created_by.ilike.${pattern},tags.ilike.${pattern}`,
    )
  }

  const { data, error } = await query.order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapOperationsFeedEntry) as OperationsFeedEntry[]
}

function mapOperationsFeedEntry(row: Record<string, unknown>): OperationsFeedEntry {
  return {
    ...row,
    tags: parseTags(row.tags),
  } as OperationsFeedEntry
}

function parseTags(value: unknown) {
  if (Array.isArray(value)) return value.map(String)
  if (typeof value !== 'string') return []
  return value.split(',').map((tag) => tag.trim()).filter(Boolean)
}
