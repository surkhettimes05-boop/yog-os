import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { Order } from './types'

export async function listOrders(): Promise<Order[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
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
    .order('order_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as unknown as Order[]
}
