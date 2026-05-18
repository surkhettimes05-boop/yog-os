'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { archiveFieldReport } from './actions'
export function FieldReportArchiveForm({ id }: { id: string }) {
 const [message, setMessage]=useState<string>()
 return <form action={async()=>{const result=await archiveFieldReport(id); setMessage(result.status === 'idle' ? undefined : result.message)}}>
  <Button variant="secondary">Archive</Button>{message ? <span className="ml-2 text-xs">{message}</span>:null}
 </form>
}
