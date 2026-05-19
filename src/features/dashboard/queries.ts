import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { OperationsFeedEntry } from '@/features/operations-feed/types'
import type { ValidationDashboardSummary } from '@/features/product-validation/types'

export type DashboardMetrics = {
  openOrders: number
  delayedPayments: number
  lowStockProducts: number
  inactiveRetailers: number
}

export type LowStockProduct = {
  id: string
  sku: string
  name: string
  flavor: string
  pack_size: string
  stock_quantity: number
  low_stock_threshold: number
  status: 'active' | 'inactive'
}

export type DashboardValidationSummary = {
  bestPerformingFlavor: string | null
  fastestReorderProduct: string | null
  packagingIssueCount: number
  strongestRepeatRetailer: string | null
}

type DashboardSummaryRow = {
  open_orders: number
  delayed_payment_count: number
  low_stock_count: number
  inactive_retailer_count: number
}

export type DashboardFilters = {
  city?: string
  productId?: string
  retailerType?: string
  dateFrom?: string
  dateTo?: string
}

export type DelayedPaymentOrder = {
  id: string
  order_date: string
  payment_status: 'unpaid' | 'partial'
  total_amount: number
  retailers: { shop_name: string; location: string }[] | { shop_name: string; location: string } | null
}

const dashboardProductColumns =
  'id, sku, name, flavor, pack_size, stock_quantity, low_stock_threshold, status'

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('dashboard_summary')
    .select(
      'open_orders, delayed_payment_count, low_stock_count, inactive_retailer_count',
    )
    .single()

  if (error) {
    throw new Error(error.message)
  }

  const summary = data as DashboardSummaryRow

  return {
    openOrders: summary.open_orders,
    delayedPayments: summary.delayed_payment_count,
    lowStockProducts: summary.low_stock_count,
    inactiveRetailers: summary.inactive_retailer_count,
  }
}

export async function getDashboardValidationSummary(): Promise<DashboardValidationSummary> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('validation_dashboard_summary')
    .select(
      'best_performing_flavor, fastest_reorder_product, packaging_issue_count, strongest_repeat_retailer',
    )
    .single()

  if (error) {
    throw new Error(error.message)
  }

  const summary = data as ValidationDashboardSummary

  return {
    bestPerformingFlavor: summary.best_performing_flavor,
    fastestReorderProduct: summary.fastest_reorder_product,
    packagingIssueCount: summary.packaging_issue_count,
    strongestRepeatRetailer: summary.strongest_repeat_retailer,
  }
}

export async function listDashboardOperationsFeed(): Promise<OperationsFeedEntry[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('operations_feed')
    .select('id, category, title, summary, related_module, priority, tags, created_by, created_at')
    .order('created_at', { ascending: false })
    .limit(8)

  if (error) throw new Error(error.message)
  return (data ?? []).map(mapOperationsFeedEntry) as OperationsFeedEntry[]
}

export async function listLowStockProducts(filters: DashboardFilters = {}): Promise<LowStockProduct[]> {
  const supabase = await createClient()
  let query = supabase
    .from('low_stock_products')
    .select(dashboardProductColumns)
  if (filters.productId) query = query.eq('id', filters.productId)
  const { data, error } = await query.order('name').order('sku')

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as LowStockProduct[]
}

export async function listDelayedPaymentOrders(filters: DashboardFilters = {}): Promise<DelayedPaymentOrder[]> {
  const supabase = await createClient()
  let query = supabase
    .from('orders')
    .select(
      'id, order_date, payment_status, total_amount, retailers!inner(shop_name, location, shop_type)',
    )
    .in('payment_status', ['unpaid', 'partial'])

  if (filters.dateFrom) query = query.gte('order_date', filters.dateFrom)
  if (filters.dateTo) query = query.lte('order_date', filters.dateTo)
  if (filters.city) query = query.eq('retailers.location', filters.city)
  if (filters.retailerType) query = query.eq('retailers.shop_type', filters.retailerType)
  query = query.neq('delivery_status', 'cancelled')

  const { data, error } = await query.order('order_date', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []) as unknown as DelayedPaymentOrder[]
}

function mapOperationsFeedEntry(row: Record<string, unknown>): OperationsFeedEntry {
  return {
    ...row,
    tags: parseOperationFeedTags(row.tags),
  } as OperationsFeedEntry
}

function parseOperationFeedTags(value: unknown) {
  if (Array.isArray(value)) return value.map(String)
  if (typeof value !== 'string') return []
  return value.split(',').map((tag) => tag.trim()).filter(Boolean)
}
