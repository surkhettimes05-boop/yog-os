import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { ValidationDashboardSummary } from '@/features/product-validation/types'

export type OperationsIntelligenceMetrics = {
  averageReorderCycleDays: number
  repeatRetailerPercentage: number
  topMovingSku: string | null
}
export type InactiveRetailer = { id: string; shop_name: string; status: 'inactive' }
export type OperationsValidationSummary = {
  bestPerformingFlavor: string | null
  fastestReorderProduct: string | null
  packagingIssueCount: number
  strongestRepeatRetailer: string | null
}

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

export async function getOperationsValidationSummary(): Promise<OperationsValidationSummary> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('validation_dashboard_summary')
    .select(
      'best_performing_flavor, fastest_reorder_product, packaging_issue_count, strongest_repeat_retailer',
    )
    .single()

  if (error) throw new Error(error.message)

  const summary = data as ValidationDashboardSummary

  return {
    bestPerformingFlavor: summary.best_performing_flavor,
    fastestReorderProduct: summary.fastest_reorder_product,
    packagingIssueCount: summary.packaging_issue_count,
    strongestRepeatRetailer: summary.strongest_repeat_retailer,
  }
}
