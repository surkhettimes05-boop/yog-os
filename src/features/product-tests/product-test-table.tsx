import { Card } from '@/components/ui/card'
import { Fragment } from 'react'
import { ProductTestArchiveForm } from './product-test-archive-form'
import { ProductTestForm } from './product-test-form'
import type { Product } from '@/features/products/types'
import type { ProductTest } from './types'

export function ProductTestTable({ tests, products = [] }: { tests: ProductTest[]; products?: Product[] }) {
  if (tests.length === 0) return <Card className="p-5 text-sm text-stone-600">No product tests yet.</Card>
  return (
    <Card className="overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-stone-200 text-stone-600">
          <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Tester</th><th className="px-4 py-3">Scores</th><th className="px-4 py-3">Action</th></tr>
        </thead>
        <tbody>
          {tests.map((test) => (
            <Fragment key={test.id}>
              <tr key={test.id}>
                <td className="px-4 py-3"><p className="font-medium">{test.product_name}</p><p className="text-stone-600">{test.version_name}</p></td>
                <td className="px-4 py-3">{test.tester_name}</td>
                <td className="px-4 py-3">{test.taste_score}/{test.crunch_score}/{test.spice_score}</td>
                <td className="px-4 py-3"><ProductTestArchiveForm id={test.id} /></td>
              </tr>
              <tr key={`${test.id}-edit`}>
                <td className="border-t border-stone-200 px-4 py-3" colSpan={4}>
                  <details>
                    <summary className="cursor-pointer text-sm font-medium text-stone-700">Edit product test</summary>
                    <div className="mt-3"><ProductTestForm products={products} test={test} /></div>
                  </details>
                </td>
              </tr>
            </Fragment>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
