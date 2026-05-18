'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { archiveProductTest } from './actions'

export function ProductTestArchiveForm({ id }: { id: string }) {
  const [message, setMessage] = useState<string>()
  return (
    <form
      action={async () => {
        const result = await archiveProductTest(id)
        setMessage(result.status === 'idle' ? undefined : result.message)
      }}
    >
      <Button type="submit" variant="secondary">Archive</Button>
      {message ? <span className="ml-2 text-xs text-stone-600">{message}</span> : null}
    </form>
  )
}
