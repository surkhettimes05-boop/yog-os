import { Fragment } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ContentIdeaForm } from './content-idea-form'
import { archiveContentIdea } from './actions'
import type { ContentIdea } from './types'
 export function ContentIdeaTable({ideas}:{ideas:ContentIdea[]}){if(!ideas.length)return <Card className="p-5 text-sm text-stone-600">No content ideas match this view. Add a hook above or clear the status filter.</Card>; return <Card className="overflow-hidden"><table className="w-full text-left text-sm"><thead><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead><tbody>{ideas.map(i=><Fragment key={i.id}><tr><td className="px-4 py-3">{i.title}</td><td className="px-4 py-3">{i.status}</td><td className="px-4 py-3"><form action={async()=>{await archiveContentIdea(i.id)}}><Button variant="secondary">Archive</Button></form></td></tr><tr><td className="px-4 py-3" colSpan={3}><details><summary>Edit content idea</summary><ContentIdeaForm idea={i}/></details></td></tr></Fragment>)}</tbody></table></Card>}
