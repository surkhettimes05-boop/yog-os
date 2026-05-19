'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { setProductStatus, type ProductActionState } from './actions'
import type { ProductStatus } from './types'

type ProductStatusAction = (
  previousState: ProductActionState,
  formData: FormData,
) => Promise<ProductActionState>

const initialProductStatusState: ProductActionState = { status: 'idle' }

export function ProductStatusForm({
  productId,
  currentStatus,
  action,
}: {
  productId: string
  currentStatus: ProductStatus
  action?: ProductStatusAction
}) {
  const nextStatus = currentStatus === 'active' ? 'inactive' : 'active'
  const defaultAction: ProductStatusAction = async (_previousState, formData) =>
    setProductStatus(productId, formData.get('status'))
  const [state, formAction, isPending] = useActionState(
    action ?? defaultAction,
    initialProductStatusState,
  )

  return (
    <div className="space-y-2">
      <form action={formAction}>
        <input name="status" type="hidden" value={nextStatus} />
        <Button
          className="px-3 py-1.5 capitalize"
          disabled={isPending}
          type="submit"
          variant="secondary"
        >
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
