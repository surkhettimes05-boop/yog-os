import { submitProductStatus } from './actions'
import { ProductForm } from './product-form'
import type { Product } from './types'

export function ProductTable({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return <p className="rounded-3xl border border-stone-200 bg-stone-50 p-5 text-sm text-stone-600">No products yet.</p>
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-stone-200 bg-stone-50">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-stone-200 text-stone-600">
          <tr>
            <th className="px-4 py-3 font-medium">Product</th>
            <th className="px-4 py-3 font-medium">SKU</th>
            <th className="px-4 py-3 font-medium">Price</th>
            <th className="px-4 py-3 font-medium">Stock</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const isLowStock = product.stock_quantity <= product.low_stock_threshold
            const nextStatus = product.status === 'active' ? 'inactive' : 'active'

            return [
              <tr className={isLowStock ? 'bg-amber-50' : undefined} key={product.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-stone-950">{product.name}</p>
                  <p className="text-stone-600">
                    {product.flavor} · {product.pack_size}
                  </p>
                </td>
                <td className="px-4 py-3">{product.sku}</td>
                <td className="px-4 py-3">{product.selling_price}</td>
                <td className="px-4 py-3">
                  <span>{product.stock_quantity}</span>
                  {isLowStock ? <span className="ml-2 rounded-full bg-amber-200 px-2 py-1 text-xs text-amber-950">Low stock</span> : null}
                </td>
                <td className="px-4 py-3 capitalize">{product.status}</td>
                <td className="px-4 py-3">
                  <form action={submitProductStatus.bind(null, product.id, nextStatus)}>
                    <button className="rounded-lg border border-stone-300 px-3 py-1.5 capitalize hover:bg-stone-100" type="submit">
                      {product.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </form>
                </td>
              </tr>,
              <tr key={`${product.id}-edit`}>
                <td className="border-t border-stone-200 px-4 py-3" colSpan={6}>
                  <details>
                    <summary className="cursor-pointer text-sm font-medium text-stone-700">Edit product</summary>
                    <div className="mt-3">
                      <ProductForm product={product} />
                    </div>
                  </details>
                </td>
              </tr>,
            ]
          })}
        </tbody>
      </table>
    </div>
  )
}
