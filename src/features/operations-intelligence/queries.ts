import 'server-only'
import { createClient } from '@/lib/supabase/server'

export type OperationsIntelligenceMetrics = {
  averageReorderCycleDays: number
  repeatRetailerPercentage: number
  topMovingSku: string | null
}
export type InactiveRetailer = { id: string; shop_name: string; status: 'inactive' }

export async function getOperationsIntelligenceMetrics(): Promise<OperationsIntelligenceMetrics> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('operations_intelligence_summary')
    .select('average_reorder_cycle_days, repeat_retailer_percentage, top_moving_sku')
    .single()
  if (error) throw new Error(error.message)
  return {
    averageReorderCycleDays: Number(data.average_reorder_cycle_days),
    repeatRetailerPercentage: Number(data.repeat_retailer_percentage),
    topMovingSku: data.top_moving_sku,
  }
}

export async function listInactiveRetailers(): Promise<InactiveRetailer[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('inactive_retailers').select('id, shop_name, status').order('shop_name')
  if (error) throw new Error(error.message)
  return (data ?? []) as InactiveRetailer[]
}
