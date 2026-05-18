import { ProductForm } from './product-form'
import { ProductStatusForm } from './product-status-form'
import { StatusBadge, StockBadge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { Product } from './types'

export function ProductTable({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return <Card className="p-5 text-sm text-stone-600">No products yet. Create the first catalog item above.</Card>
  }

  return (
    <Card className="overflow-hidden">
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
                  <span className="mr-2">{product.stock_quantity}</span>
                  <StockBadge stock={product.stock_quantity} threshold={product.low_stock_threshold} />
                </td>
                <td className="px-4 py-3"><StatusBadge status={product.status} /></td>
                <td className="px-4 py-3">
                  <ProductStatusForm currentStatus={product.status} productId={product.id} />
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
    </Card>
  )
}
