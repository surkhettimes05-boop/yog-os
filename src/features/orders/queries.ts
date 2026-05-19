import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { Order } from './types'

export type OrderFilters = {
  city?: string
  retailerType?: string
  dateFrom?: string
  dateTo?: string
}

export async function listOrders(filters: OrderFilters = {}): Promise<Order[]> {
  const supabase = await createClient()
  let query = supabase
    .from('orders')
    .select(`
      id,
      order_date,
      payment_status,
      delivery_status,
      total_amount,
      retailer:retailers (
        id,
        shop_name,
        owner_name,
        phone,
        location,
        shop_type,
        notes,
        status
      ),
      items:order_items (
        id,
        product_id,
        quantity,
        unit_price,
        line_total,
        product:products (
          id,
          sku,
          name,
          flavor,
          pack_size,
          mrp,
          cost_price,
          selling_price,
          stock_quantity,
          low_stock_threshold,
          status
        )
      )
    `)
  if (filters.city) query = query.contains('retailer', { location: filters.city })
  if (filters.retailerType) query = query.eq('retailer.shop_type', filters.retailerType)
  if (filters.dateFrom) query = query.gte('order_date', filters.dateFrom)
  if (filters.dateTo) query = query.lte('order_date', filters.dateTo)
  const { data, error } = await query.order('order_date', { ascending: false }).order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as unknown as Order[]
}
