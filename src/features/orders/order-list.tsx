import { OrderDetail } from './order-detail'
import { Card } from '@/components/ui/card'
import type { Order } from './types'

export function OrderList({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return <Card className="p-5 text-sm text-stone-600">No orders yet. New orders will appear here once created.</Card>
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <OrderDetail key={order.id} order={order} />
      ))}
    </div>
  )
}
