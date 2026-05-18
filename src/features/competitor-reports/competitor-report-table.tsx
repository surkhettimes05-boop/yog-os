import { Card } from '@/components/ui/card'
import type { CompetitorReport } from './types'
export function CompetitorReportTable({ reports }: { reports: CompetitorReport[] }) {
  return <Card className="p-5"><h2 className="text-lg font-semibold">Recent competitor reports</h2><div className="mt-4 space-y-3">{reports.map((report) => <div key={report.id} className="rounded-xl border border-stone-200 p-3 text-sm"><p className="font-medium">{report.competitor_brand}</p><p>{report.product_name}</p><p>{report.retailers.shop_name}</p></div>)}</div></Card>
}
