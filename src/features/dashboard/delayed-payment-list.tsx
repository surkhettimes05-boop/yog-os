import { Card } from '@/components/ui/card'
import type { DelayedPaymentOrder } from './queries'

const money = new Intl.NumberFormat('en-NP', { style: 'currency', currency: 'NPR' })

export function DelayedPaymentList({ orders }: { orders: DelayedPaymentOrder[] }) {
  return (
    <Card className="p-5">
      <div>
        <h2 className="text-lg font-semibold">Delayed payments</h2>
        <p className="mt-1 text-sm text-stone-600">Unpaid or partial orders that need follow-up.</p>
      </div>
      {orders.length === 0 ? (
        <p className="mt-5 rounded-xl bg-stone-100 px-4 py-3 text-sm text-stone-600">No delayed payments.</p>
      ) : (
        <ul className="mt-5 divide-y divide-stone-200">
          {orders.map((order) => (
            <li className="flex items-center justify-between py-3" key={order.id}>
              <div>
                <p className="font-medium">{getRetailerName(order.retailers)}</p>
                <p className="text-sm text-stone-600">{order.order_date}</p>
              </div>
              <p className="text-sm font-medium text-amber-800">{money.format(order.total_amount)}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function getRetailerName(retailers: DelayedPaymentOrder['retailers']) {
  if (Array.isArray(retailers)) return retailers[0]?.shop_name ?? 'Unknown retailer'
  return retailers?.shop_name ?? 'Unknown retailer'
}
