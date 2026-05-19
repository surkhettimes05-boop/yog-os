import { Card } from '@/components/ui/card'
import type { InactiveRetailer } from './queries'
export function InactiveRetailerList({ retailers }: { retailers: InactiveRetailer[] }) {
  return <Card className="p-5"><h2 className="text-lg font-semibold">Inactive retailers</h2><div className="mt-4 space-y-3">{retailers.map((retailer) => <div key={retailer.id} className="rounded-xl border border-stone-200 p-3 text-sm">{retailer.shop_name}</div>)}</div></Card>
}
