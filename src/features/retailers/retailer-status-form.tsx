'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { setRetailerStatus, type RetailerActionState } from './actions'
import type { RetailerStatus } from './types'

type RetailerStatusAction = (
  previousState: RetailerActionState,
  formData: FormData,
) => Promise<RetailerActionState>

const initialRetailerStatusState: RetailerActionState = { status: 'idle' }

export function RetailerStatusForm({
  retailerId,
  currentStatus,
  action,
}: {
  retailerId: string
  currentStatus: RetailerStatus
  action?: RetailerStatusAction
}) {
  const nextStatus = currentStatus === 'active' ? 'inactive' : 'active'
  const defaultAction: RetailerStatusAction = async (_previousState, formData) =>
    setRetailerStatus(retailerId, formData.get('status'))
  const [state, formAction, isPending] = useActionState(
    action ?? defaultAction,
    initialRetailerStatusState,
  )

  return (
    <div className="space-y-2">
      <form action={formAction}>
        <input name="status" type="hidden" value={nextStatus} />
        <Button className="px-3 py-1.5 capitalize" disabled={isPending} type="submit" variant="secondary">
          {currentStatus === 'active' ? 'Deactivate' : 'Activate'}
        </Button>
      </form>
      {state.status === 'error' ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-2 py-1.5 text-xs text-red-700" role="alert">
          {state.message}
        </p>
      ) : null}
    </div>
  )
}
