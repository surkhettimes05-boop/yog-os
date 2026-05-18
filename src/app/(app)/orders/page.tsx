import { listActiveProducts } from '@/features/products/queries'
import { listOrderableRetailers } from '@/features/retailers/queries'
import { OrderForm } from '@/features/orders/order-form'
import { OrderList } from '@/features/orders/order-list'
import { listOrders } from '@/features/orders/queries'

export default async function OrdersPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | undefined>>
}) {
  const filters = (await searchParams) ?? {}
  const [products, retailers, orders] = await Promise.all([
    listActiveProducts(),
    listOrderableRetailers(),
    listOrders(filters),
  ])

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-950">Orders</h1>
        <p className="mt-1 text-sm text-stone-600">Create, review, and cancel immutable orders.</p>
      </div>
      <form className="grid gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 md:grid-cols-4">
        <select defaultValue={filters.city ?? ''} name="city"><option value="">All cities</option>{['Kathmandu','Lalitpur','Bhaktapur','Pokhara','Biratnagar','Bharatpur'].map((city) => <option key={city}>{city}</option>)}</select>
        <select defaultValue={filters.retailerType ?? ''} name="retailerType"><option value="">All retailer types</option>{['kirana','wholesaler','modern_trade','canteen'].map((type) => <option key={type}>{type}</option>)}</select>
        <input defaultValue={filters.dateFrom ?? ''} name="dateFrom" type="date" />
        <input defaultValue={filters.dateTo ?? ''} name="dateTo" type="date" />
        <button className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-medium text-white md:col-span-4 md:justify-self-start" type="submit">Apply filters</button>
      </form>
      <OrderForm products={products} retailers={retailers} />
      <OrderList orders={orders} />
    </section>
  )
}
