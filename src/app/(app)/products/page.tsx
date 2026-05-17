import { ProductForm } from '@/features/products/product-form'
import { ProductTable } from '@/features/products/product-table'
import { listProducts } from '@/features/products/queries'

export default async function ProductsPage() {
  const products = await listProducts()

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-950">Products</h1>
        <p className="mt-1 text-sm text-stone-600">Manage the catalog and monitor low stock.</p>
      </div>
      <ProductForm />
      <ProductTable products={products} />
    </section>
  )
}
