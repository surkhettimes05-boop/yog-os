import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { Product } from '@/features/products/types'

type InventoryProduct = Pick<Product, 'cost_price' | 'stock_quantity'>

export type DashboardMetrics = {
  totalRetailers: number
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  totalInventoryValue: number
  lowStockProducts: number
}

const dashboardProductColumns =
  'id, sku, name, flavor, pack_size, mrp, cost_price, selling_price, stock_quantity, low_stock_threshold, status'

export function calculateInventoryValue(products: InventoryProduct[]) {
  return products.reduce(
    (total, product) => total + product.cost_price * product.stock_quantity,
    0,
  )
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const supabase = await createClient()
  const [retailersResult, productsResult, orderCountResult, revenueResult] = await Promise.all([
    supabase.from('retailers').select('id', { count: 'exact', head: true }),
    supabase
      .from('products')
      .select('cost_price, stock_quantity, low_stock_threshold', { count: 'exact' }),
    supabase.from('orders').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('total_amount').neq('delivery_status', 'cancelled'),
  ])

  if (retailersResult.error) {
    throw new Error(retailersResult.error.message)
  }
  if (productsResult.error) {
    throw new Error(productsResult.error.message)
  }
  if (orderCountResult.error) {
    throw new Error(orderCountResult.error.message)
  }
  if (revenueResult.error) {
    throw new Error(revenueResult.error.message)
  }

  const products = productsResult.data ?? []
  const revenueOrders = revenueResult.data ?? []

  return {
    totalRetailers: retailersResult.count ?? 0,
    totalProducts: productsResult.count ?? 0,
    totalOrders: orderCountResult.count ?? 0,
    totalRevenue: revenueOrders.reduce((total, order) => total + order.total_amount, 0),
    totalInventoryValue: calculateInventoryValue(products),
    lowStockProducts: products.filter(
      (product) => product.stock_quantity <= product.low_stock_threshold,
    ).length,
  }
}

export async function listLowStockProducts(): Promise<Product[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(dashboardProductColumns)
    .filter('stock_quantity', 'lte', 'low_stock_threshold')
    .order('name')
    .order('sku')

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Product[]
}
