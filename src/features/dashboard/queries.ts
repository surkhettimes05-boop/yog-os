import 'server-only'

import { createClient } from '@/lib/supabase/server'

export type DashboardMetrics = {
  totalRetailers: number
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  totalInventoryValue: number
  lowStockProducts: number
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

type DashboardSummaryRow = {
  total_retailers: number
  total_products: number
  total_orders: number
  total_revenue: number
  total_inventory_value: number
  low_stock_count: number
}

const dashboardProductColumns =
  'id, sku, name, flavor, pack_size, stock_quantity, low_stock_threshold, status'

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('dashboard_summary')
    .select(
      'total_retailers, total_products, total_orders, total_revenue, total_inventory_value, low_stock_count',
    )
    .single()

  if (error) {
    throw new Error(error.message)
  }

  const summary = data as DashboardSummaryRow

  return {
    totalRetailers: summary.total_retailers,
    totalProducts: summary.total_products,
    totalOrders: summary.total_orders,
    totalRevenue: summary.total_revenue,
    totalInventoryValue: summary.total_inventory_value,
    lowStockProducts: summary.low_stock_count,
  }
}

export async function listLowStockProducts(): Promise<LowStockProduct[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('low_stock_products')
    .select(dashboardProductColumns)
    .order('name')
    .order('sku')

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as LowStockProduct[]
}
