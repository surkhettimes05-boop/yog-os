import { Card } from '@/components/ui/card'
import type { FlavorVersionRecentRow } from './types'

export function FlavorVersionTable({ flavorVersions }: { flavorVersions: FlavorVersionRecentRow[] }) {
  return <RecentTable
    empty="No flavor versions yet."
    headers={['Product', 'Version', 'Profile', 'Notes']}
    rows={flavorVersions.map((flavor) => [
      flavor.product_name,
      flavor.version_name,
      `${flavor.spice_level}/${flavor.crunch_level}/${flavor.salt_level}/${flavor.timur_intensity}`,
      flavor.notes || '—',
    ])}
  />
}

function RecentTable({ empty, headers, rows }: { empty: string; headers: string[]; rows: React.ReactNode[][] }) {
  if (rows.length === 0) return <Card className="p-5 text-sm text-stone-600">{empty}</Card>
  return <Card className="overflow-hidden"><table className="w-full text-left text-sm"><thead className="border-b border-stone-200 text-stone-600"><tr>{headers.map((header) => <th className="px-4 py-3" key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr className="border-b border-stone-100 last:border-0" key={index}>{row.map((cell, cellIndex) => <td className="px-4 py-3" key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></Card>
}
