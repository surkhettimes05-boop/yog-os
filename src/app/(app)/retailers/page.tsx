import { RetailerForm } from '@/features/retailers/retailer-form'
import { RetailerTable } from '@/features/retailers/retailer-table'
import { listRetailers } from '@/features/retailers/queries'

export default async function RetailersPage() {
  const retailers = await listRetailers()

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-950">Retailers</h1>
        <p className="mt-1 text-sm text-stone-600">Manage shops while preserving status history.</p>
      </div>
      <RetailerForm />
      <RetailerTable retailers={retailers} />
    </section>
  )
}
