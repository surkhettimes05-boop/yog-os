export function DashboardFilterBar({
  cities,
  products,
  retailerTypes,
  values,
}: {
  cities: string[]
  products: { id: string; name: string }[]
  retailerTypes: string[]
  values: Record<string, string | undefined>
}) {
  return (
    <form className="grid gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 md:grid-cols-5">
      <select defaultValue={values.city ?? ''} name="city"><option value="">All cities</option>{cities.map((city) => <option key={city}>{city}</option>)}</select>
      <select defaultValue={values.productId ?? ''} name="productId"><option value="">All products</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select>
      <select defaultValue={values.retailerType ?? ''} name="retailerType"><option value="">All retailer types</option>{retailerTypes.map((type) => <option key={type}>{type}</option>)}</select>
      <input defaultValue={values.dateFrom ?? ''} name="dateFrom" type="date" />
      <input defaultValue={values.dateTo ?? ''} name="dateTo" type="date" />
      <button className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-medium text-white md:col-span-5 md:justify-self-start" type="submit">Apply filters</button>
    </form>
  )
}
