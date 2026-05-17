import { OrderDetail } from './order-detail'
import type { Order } from './types'

export function OrderList({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return <p className="rounded-3xl border border-stone-200 bg-stone-50 p-5 text-sm text-stone-600">No orders yet.</p>
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <OrderDetail key={order.id} order={order} />
      ))}
    </div>
  )
}
