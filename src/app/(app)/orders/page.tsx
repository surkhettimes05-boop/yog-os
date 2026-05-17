import { listActiveProducts } from '@/features/products/queries'
import { listOrderableRetailers } from '@/features/retailers/queries'
import { OrderForm } from '@/features/orders/order-form'
import { OrderList } from '@/features/orders/order-list'
import { listOrders } from '@/features/orders/queries'

export default async function OrdersPage() {
  const [products, retailers, orders] = await Promise.all([
    listActiveProducts(),
    listOrderableRetailers(),
    listOrders(),
  ])

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-950">Orders</h1>
        <p className="mt-1 text-sm text-stone-600">Create, review, and cancel immutable orders.</p>
      </div>
      <OrderForm products={products} retailers={retailers} />
      <OrderList orders={orders} />
    </section>
  )
}
