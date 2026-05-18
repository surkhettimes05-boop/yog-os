import { FieldReportForm } from '@/features/field-reports/field-report-form'
import { FieldReportTable } from '@/features/field-reports/field-report-table'
import { listFieldReports } from '@/features/field-reports/queries'
import { listRetailers } from '@/features/retailers/queries'
export default async function FieldReportsPage(){
 const [reports, retailers]=await Promise.all([listFieldReports(), listRetailers()])
 return <div className="space-y-6"><h1 className="text-2xl font-semibold">Field Reports</h1><FieldReportForm retailers={retailers}/><FieldReportTable reports={reports} retailers={retailers}/></div>
}
