import { RetailerForm } from './retailer-form'
import { RetailerStatusForm } from './retailer-status-form'
import { StatusBadge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { Retailer } from './types'

export function RetailerTable({ retailers }: { retailers: Retailer[] }) {
  if (retailers.length === 0) {
    return <Card className="p-5 text-sm text-stone-600">No retailers yet. Add the first shop above.</Card>
  }

  return (
    <Card className="overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-stone-200 text-stone-600">
          <tr>
            <th className="px-4 py-3 font-medium">Retailer</th>
            <th className="px-4 py-3 font-medium">Contact</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {retailers.map((retailer) => [
            <tr key={retailer.id}>
              <td className="px-4 py-3">
                <p className="font-medium text-stone-950">{retailer.shop_name}</p>
                <p className="text-stone-600">{retailer.location}</p>
              </td>
              <td className="px-4 py-3">
                <p>{retailer.owner_name}</p>
                <p className="text-stone-600">{retailer.phone}</p>
              </td>
              <td className="px-4 py-3 capitalize">{retailer.shop_type.replace('_', ' ')}</td>
              <td className="px-4 py-3"><StatusBadge status={retailer.status} /></td>
              <td className="px-4 py-3">
                <RetailerStatusForm currentStatus={retailer.status} retailerId={retailer.id} />
              </td>
            </tr>,
            <tr key={`${retailer.id}-edit`}>
              <td className="border-t border-stone-200 px-4 py-3" colSpan={5}>
                <details>
                  <summary className="cursor-pointer text-sm font-medium text-stone-700">Edit retailer</summary>
                  <div className="mt-3">
                    <RetailerForm retailer={retailer} />
                  </div>
                </details>
              </td>
            </tr>,
          ])}
        </tbody>
      </table>
    </Card>
  )
}
