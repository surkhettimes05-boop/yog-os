import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { FieldReport } from './types'

export async function listFieldReports(): Promise<FieldReport[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('field_reports')
    .select('id, retailer_id, visit_date, competitor_products_seen, retailer_feedback, shelf_placement, next_follow_up_date, notes, archived_at, retailers(shop_name)')
    .is('archived_at', null)
    .order('visit_date', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => ({
    ...row,
    retailer_name: row.retailers?.[0]?.shop_name ?? 'Unknown retailer',
  })) as FieldReport[]
}
