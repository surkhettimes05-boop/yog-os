import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type {
  ConsumptionObservationRecentRow,
  FlavorPerformanceSummary,
  FlavorVersionRecentRow,
  PackagingTestRecentRow,
  ReorderAnalysisRecentRow,
  ValidationDashboardSummary,
} from './types'

export async function getValidationDashboardSummary(): Promise<ValidationDashboardSummary> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('validation_dashboard_summary').select('*').single()
  if (error) throw new Error(error.message)
  return data as ValidationDashboardSummary
}

export async function listFlavorVersions(): Promise<FlavorVersionRecentRow[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('flavor_versions')
    .select('id, product_id, products(name), version_name, spice_level, crunch_level, salt_level, timur_intensity, notes, created_at')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => ({
    ...row,
    product_name: relationName(row.products),
  })) as FlavorVersionRecentRow[]
}

export async function listConsumptionObservations(): Promise<ConsumptionObservationRecentRow[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('consumption_observations')
    .select('id, tester_name, flavor_version_id, flavor_versions(version_name, products(name)), finished_pack, shared_with_others, asked_to_buy_again, reaction_notes, created_at')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => ({
    ...row,
    flavor_version_name: relationName(row.flavor_versions, 'version_name'),
    product_name: relationName(nestedRelation(row.flavor_versions, 'products')),
  })) as ConsumptionObservationRecentRow[]
}

export async function listPackagingTests(): Promise<PackagingTestRecentRow[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('packaging_tests')
    .select('id, product_id, products(name), test_type, damage_found, seal_quality, moisture_issue, shelf_visibility_score, notes, created_at')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => ({ ...row, product_name: relationName(row.products) })) as PackagingTestRecentRow[]
}

export async function listReorderAnalysis(): Promise<ReorderAnalysisRecentRow[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('reorder_analysis')
    .select('id, retailer_id, retailers(shop_name), product_id, products(name), days_to_reorder, reorder_count, payment_delay, notes, created_at')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => ({
    ...row,
    retailer_name: relationName(row.retailers, 'shop_name'),
    product_name: relationName(row.products),
  })) as ReorderAnalysisRecentRow[]
}

export async function listFlavorPerformanceSummary(): Promise<FlavorPerformanceSummary[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('flavor_performance_summary')
    .select('*')
    .order('repeat_intent_percentage', { ascending: false })
    .order('average_taste_score', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as FlavorPerformanceSummary[]
}

function firstRelation(value: unknown): Record<string, unknown> | null {
  if (Array.isArray(value)) return (value[0] as Record<string, unknown> | undefined) ?? null
  return (value as Record<string, unknown> | null) ?? null
}

function relationName(value: unknown, key = 'name') {
  const relation = firstRelation(value)
  return typeof relation?.[key] === 'string' ? relation[key] as string : 'Unknown'
}

function nestedRelation(value: unknown, key: string) {
  return firstRelation(value)?.[key]
}
