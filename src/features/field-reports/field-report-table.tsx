import { Card } from '@/components/ui/card'
import { Fragment } from 'react'
import { FieldReportArchiveForm } from './field-report-archive-form'
import { FieldReportForm } from './field-report-form'
import type { Retailer } from '@/features/retailers/types'
import type { FieldReport } from './types'
export function FieldReportTable({ reports, retailers = [] }: { reports: FieldReport[]; retailers?: Retailer[] }) {
 if (reports.length===0) return <Card className="p-5 text-sm text-stone-600">No field reports yet.</Card>
 return <Card className="overflow-hidden"><table className="w-full text-left text-sm"><thead className="border-b border-stone-200 text-stone-600"><tr><th className="px-4 py-3">Retailer</th><th className="px-4 py-3">Visit date</th><th className="px-4 py-3">Feedback</th><th className="px-4 py-3">Action</th></tr></thead><tbody>{reports.map((report)=><Fragment key={report.id}><tr><td className="px-4 py-3">{report.retailer_name}</td><td className="px-4 py-3">{report.visit_date}</td><td className="px-4 py-3">{report.retailer_feedback}</td><td className="px-4 py-3"><FieldReportArchiveForm id={report.id}/></td></tr><tr><td className="border-t border-stone-200 px-4 py-3" colSpan={4}><details><summary className="cursor-pointer text-sm font-medium text-stone-700">Edit field report</summary><div className="mt-3"><FieldReportForm retailers={retailers} report={report}/></div></details></td></tr></Fragment>)}</tbody></table></Card>
}
