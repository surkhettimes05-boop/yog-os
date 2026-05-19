import { Fragment } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { archiveAiInsight } from './actions'
import { AiInsightForm } from './ai-insight-form'
import type { AiInsight } from './types'
export function AiInsightTable({insights}:{insights:AiInsight[]}){if(!insights.length)return <Card className="p-5 text-sm text-stone-600">No insights match this view. Add an operational insight above or clear the priority filter.</Card>; return <Card className="overflow-hidden"><table className="w-full text-left text-sm"><thead><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Priority</th><th className="px-4 py-3">Action</th></tr></thead><tbody>{insights.map(i=><Fragment key={i.id}><tr><td className="px-4 py-3">{i.title}</td><td className="px-4 py-3">{i.priority}</td><td className="px-4 py-3"><form action={async()=>{await archiveAiInsight(i.id)}}><Button variant="secondary">Archive</Button></form></td></tr><tr><td className="px-4 py-3" colSpan={3}><details><summary>Edit insight</summary><AiInsightForm insight={i}/></details></td></tr></Fragment>)}</tbody></table></Card>}
