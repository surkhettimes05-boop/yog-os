import { CompetitorReportForm } from '@/features/competitor-reports/competitor-report-form'
import { CompetitorReportTable } from '@/features/competitor-reports/competitor-report-table'
import { listCompetitorReports, listCompetitorRetailers } from '@/features/competitor-reports/queries'
export default async function CompetitorReportsPage() {
  const [retailers, reports] = await Promise.all([listCompetitorRetailers(), listCompetitorReports()])
  return <section className="space-y-6"><div><h1 className="text-2xl font-semibold">Competitor Reports</h1><p className="mt-1 text-sm text-stone-600">Capture field intelligence quickly and keep recent signals visible.</p></div><div className="grid gap-6 xl:grid-cols-2"><CompetitorReportForm retailers={retailers} /><CompetitorReportTable reports={reports} /></div></section>
}
