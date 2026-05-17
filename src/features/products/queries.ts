import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { Product } from './types'

const productColumns =
  'id, sku, name, flavor, pack_size, mrp, cost_price, selling_price, stock_quantity, low_stock_threshold, status'

export async function listProducts(): Promise<Product[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(productColumns)
    .order('name')
    .order('sku')

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Product[]
}

export async function listActiveProducts(): Promise<Product[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(productColumns)
    .eq('status', 'active')
    .order('name')
    .order('sku')

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Product[]
}
