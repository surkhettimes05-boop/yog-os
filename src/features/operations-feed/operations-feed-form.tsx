'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createOperationsFeedEntry, type OperationsFeedActionState } from './actions'
import { operationsFeedCategories, operationsFeedPriorities } from './types'

const initialState: OperationsFeedActionState = { status: 'idle' }

export function OperationsFeedForm() {
  const [state, action, pending] = useActionState(createOperationsFeedEntry, initialState)

  return (
    <Card className="p-5">
      <form action={action} className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <h2 className="text-lg font-semibold">Create feed entry</h2>
          <p className="mt-1 text-sm text-stone-600">Capture the operational signal while it is fresh.</p>
        </div>
        <label className="space-y-2 text-sm">
          <span>Category</span>
          <Select name="category" required defaultValue="field_observation">
            {operationsFeedCategories.map((category) => (
              <option key={category} value={category}>{formatLabel(category)}</option>
            ))}
          </Select>
        </label>
        <label className="space-y-2 text-sm">
          <span>Priority</span>
          <Select name="priority" required defaultValue="medium">
            {operationsFeedPriorities.map((priority) => (
              <option key={priority} value={priority}>{formatLabel(priority)}</option>
            ))}
          </Select>
        </label>
        <label className="space-y-2 text-sm md:col-span-2">
          <span>Title</span>
          <Input name="title" placeholder="Short operational signal" required />
        </label>
        <label className="space-y-2 text-sm md:col-span-2">
          <span>Summary</span>
          <Textarea name="summary" rows={3} placeholder="What happened, why it matters, and any next action." required />
        </label>
        <label className="space-y-2 text-sm">
          <span>Related module</span>
          <Input name="related_module" placeholder="inventory, retailers, product-validation" required />
        </label>
        <label className="space-y-2 text-sm">
          <span>Created by</span>
          <Input name="created_by" placeholder="Founder, Ops, Field team" required />
        </label>
        <label className="space-y-2 text-sm md:col-span-2">
          <span>Tags</span>
          <Input name="tags" placeholder="comma-separated: kathmandu, packaging, reorder" />
        </label>
        {state.status !== 'idle' ? (
          <p className={`text-sm md:col-span-2 rounded-xl border px-3 py-2 ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>
            {state.message}
          </p>
        ) : null}
        <div className="md:col-span-2">
          <Button disabled={pending}>Save feed entry</Button>
        </div>
      </form>
    </Card>
  )
}

function formatLabel(value: string) {
  return value.split('_').join(' ')
}
