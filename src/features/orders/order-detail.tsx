'use client'

import { useState, useTransition } from 'react'
import { cancelOrder, type OrderActionState } from './actions'
import type { Order } from './types'

export function OrderDetail({ order }: { order: Order }) {
  const [state, setState] = useState<OrderActionState>({ status: 'idle' })
  const [isPending, startTransition] = useTransition()
  const isCancelled = order.delivery_status === 'cancelled'

  return (
    <div
      className={`space-y-4 rounded-3xl border border-stone-200 p-5 ${
        isCancelled ? 'bg-stone-100 opacity-75' : 'bg-stone-50'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-stone-950">{order.retailer.shop_name}</h3>
          <p className="text-sm text-stone-600">{order.order_date}</p>
          <p className="mt-1 text-xs text-stone-500">Immutable after creation.</p>
        </div>
        <div className="text-right text-sm">
          <p className="capitalize">{order.payment_status}</p>
          <p
            className={`capitalize ${
              isCancelled ? 'rounded-full bg-stone-200 px-2 py-1 text-stone-700' : ''
            }`}
          >
            {order.delivery_status}
          </p>
        </div>
      </div>

      <ul className="space-y-2 text-sm">
        {order.items.map((item) => (
          <li className="flex justify-between gap-3" key={item.id}>
            <span>
              {item.product.name} × {item.quantity}
            </span>
            <span>{item.line_total}</span>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between border-t border-stone-200 pt-3">
        <span className="text-sm font-medium text-stone-700">Total</span>
        <span className="font-semibold text-stone-950">{order.total_amount}</span>
      </div>

      {!isCancelled ? (
        <button
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-60"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              setState(await cancelOrder(order.id))
            })
          }
          type="button"
        >
          Cancel order
        </button>
      ) : null}

      {state.status !== 'idle' ? (
        <p className={`rounded-xl border px-3 py-2 text-sm ${state.status === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role={state.status === 'error' ? 'alert' : 'status'}>
          {state.message}
        </p>
      ) : null}
    </div>
  )
}
