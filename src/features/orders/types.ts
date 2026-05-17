import type { Product } from '@/features/products/types'
import type { Retailer } from '@/features/retailers/types'
import type { OrderInput } from '@/lib/validation'

export type PaymentStatus = 'unpaid' | 'partial' | 'paid'
export type DeliveryStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled'

export type OrderItemInput = OrderInput['items'][number]
export type BuiltOrderItem = OrderItemInput & { line_total: number }

export type OrderItem = BuiltOrderItem & {
  id: string
  product: Product
}

export type Order = {
  id: string
  order_date: string
  payment_status: PaymentStatus
  delivery_status: DeliveryStatus
  total_amount: number
  retailer: Retailer
  items: OrderItem[]
}

export function buildOrderPayload(retailer_id: string, items: OrderItemInput[]) {
  const builtItems = items.map((item) => ({
    ...item,
    line_total: item.quantity * item.unit_price,
  }))

  return {
    retailer_id,
    items: builtItems,
    total_amount: builtItems.reduce((total, item) => total + item.line_total, 0),
  }
}
