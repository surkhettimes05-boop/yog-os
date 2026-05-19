import 'server-only'

import { createClient } from '@/lib/supabase/server'
import {
  operationsFeedCategories,
  operationsFeedPriorities,
  type OperationsFeedCategory,
  type OperationsFeedEntry,
  type OperationsFeedFilters,
  type OperationsFeedPriority,
} from './types'

const operationsFeedColumns = 'id, category, title, summary, related_module, priority, tags, created_by, created_at'

export async function listOperationsFeedEntries(
  filters: OperationsFeedFilters = {},
): Promise<OperationsFeedEntry[]> {
  const supabase = await createClient()
  let query = supabase.from('operations_feed').select(operationsFeedColumns)

  if (isOperationsFeedCategory(filters.category)) query = query.eq('category', filters.category)
  if (isOperationsFeedPriority(filters.priority)) query = query.eq('priority', filters.priority)

  const keyword = normalizeKeyword(filters.q)
  if (keyword) {
    const pattern = `%${keyword}%`
    query = query.or(
      `title.ilike.${pattern},summary.ilike.${pattern},related_module.ilike.${pattern},created_by.ilike.${pattern}`,
    )
  }

  const { data, error } = await query.order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapOperationsFeedEntry) as OperationsFeedEntry[]
}

function isOperationsFeedCategory(value: string | undefined): value is OperationsFeedCategory {
  return operationsFeedCategories.includes(value as OperationsFeedCategory)
}

function isOperationsFeedPriority(value: string | undefined): value is OperationsFeedPriority {
  return operationsFeedPriorities.includes(value as OperationsFeedPriority)
}

function normalizeKeyword(value: string | undefined) {
  return value?.replace(/[,%]/g, ' ').replace(/\s+/g, ' ').trim()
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
