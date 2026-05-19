import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { CompetitorReport, CompetitorRetailerOption } from './types'

export async function listCompetitorRetailers(): Promise<CompetitorRetailerOption[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('retailers').select('id, shop_name').order('shop_name')
  if (error) throw new Error(error.message)
  return (data ?? []) as CompetitorRetailerOption[]
}

export async function listCompetitorReports(): Promise<CompetitorReport[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('competitor_reports')
    .select('id, retailer_id, competitor_brand, product_name, price, shelf_visibility, retailer_feedback, notes, created_at, retailers(id, shop_name)')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as unknown as CompetitorReport[]
}
