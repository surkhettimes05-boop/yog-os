import { createProduct, updateProduct } from './actions'
import type { Product } from './types'

export function ProductForm({ product }: { product?: Product }) {
  const action = product ? updateProduct.bind(null, product.id) : createProduct

  return (
    <form action={action} className="grid gap-4 rounded-3xl border border-stone-200 bg-stone-50 p-5 md:grid-cols-2">
      <h2 className="md:col-span-2 text-lg font-semibold text-stone-950">
        {product ? 'Edit product' : 'Add product'}
      </h2>
      <Field label="Name" name="name" defaultValue={product?.name} />
      <Field label="SKU" name="sku" defaultValue={product?.sku} />
      <Field label="Flavor" name="flavor" defaultValue={product?.flavor} />
      <Field label="Pack size" name="pack_size" defaultValue={product?.pack_size} />
      <Field label="MRP" name="mrp" type="number" step="0.01" defaultValue={product?.mrp} />
      <Field label="Cost price" name="cost_price" type="number" step="0.01" defaultValue={product?.cost_price} />
      <Field label="Selling price" name="selling_price" type="number" step="0.01" defaultValue={product?.selling_price} />
      <div className="space-y-2">
        <Field
          label="Stock quantity"
          name="stock_quantity"
          type="number"
          defaultValue={product?.stock_quantity ?? 0}
          readOnly={Boolean(product)}
        />
        {product ? <p className="text-xs text-stone-500">Managed by inventory transactions after creation.</p> : null}
      </div>
      <Field
        label="Low stock threshold"
        name="low_stock_threshold"
        type="number"
        defaultValue={product?.low_stock_threshold ?? 0}
      />
      <label className="space-y-2 text-sm text-stone-700">
        <span className="block font-medium">Status</span>
        <select
          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-950"
          defaultValue={product?.status ?? 'active'}
          name="status"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </label>
      <div className="md:col-span-2">
        <button className="rounded-xl bg-stone-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-800" type="submit">
          {product ? 'Save product' : 'Create product'}
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  name,
  ...props
}: {
  label: string
  name: string
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="space-y-2 text-sm text-stone-700">
      <span className="block font-medium">{label}</span>
      <input
        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-950 read-only:bg-stone-100"
        min={props.type === 'number' ? 0 : undefined}
        name={name}
        required
        {...props}
      />
    </label>
  )
}
