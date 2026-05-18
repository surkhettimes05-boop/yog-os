import type { Product } from '@/features/products/types'

export function LowStockList({ products }: { products: Product[] }) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-stone-50 p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-stone-950">Low-stock products</h2>
        <p className="mt-1 text-sm text-stone-600">Products at or below their own stock threshold.</p>
      </div>

      {products.length === 0 ? (
        <p className="mt-5 rounded-xl bg-stone-100 px-4 py-3 text-sm text-stone-600">
          No products are currently low on stock.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-stone-200">
          {products.map((product) => (
            <li className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between" key={product.id}>
              <div>
                <p className="font-medium text-stone-950">{product.name}</p>
                <p className="text-sm text-stone-600">{product.sku}</p>
              </div>
              <div className="text-sm sm:text-right">
                <p className="font-medium text-amber-700">{product.stock_quantity} in stock</p>
                <p className="text-stone-600">Threshold {product.low_stock_threshold}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
