import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { ProductTest, ProductTestSummary } from './types'

export async function listProductTests(): Promise<ProductTest[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('product_tests')
    .select(
      'id, tester_name, age_group, product_id, version_name, taste_score, crunch_score, spice_score, would_buy_again, comments, archived_at, products(name)',
    )
    .is('archived_at', null)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  return (data ?? []).map((row) => ({
    ...row,
    product_name: row.products?.[0]?.name ?? 'Unknown product',
  })) as ProductTest[]
}

export async function getProductTestSummary(): Promise<ProductTestSummary> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('product_test_summary')
    .select('average_taste_score, average_crunch_score, would_buy_again_percentage')
    .single()

  if (error) throw new Error(error.message)

  return {
    averageTasteScore: Number(data.average_taste_score ?? 0),
    averageCrunchScore: Number(data.average_crunch_score ?? 0),
    wouldBuyAgainPercent: Number(data.would_buy_again_percentage ?? 0),
  }
}

export async function getLatestFieldInsight(): Promise<string> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('latest_field_insight')
    .select('retailer_feedback, competitor_products_seen, shelf_placement, notes')
    .maybeSingle()

  if (error) throw new Error(error.message)

  if (!data) return 'No field insight yet.'

  return (
    data.retailer_feedback ||
    data.competitor_products_seen ||
    data.shelf_placement ||
    data.notes ||
    'No field insight yet.'
  )
}
