'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { orderSchema } from '@/lib/validation'
import { buildOrderPayload } from './types'
import { z } from 'zod'

export type OrderActionState =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | {
      status: 'error'
      message: string
      fieldErrors?: Partial<Record<keyof z.infer<typeof orderSchema>, string[]>>
    }

function formValue(formData: FormData, key: string) {
  return formData.get(key) ?? ''
}

function orderPayload(formData: FormData) {
  let items: unknown = []

  try {
    items = JSON.parse(String(formValue(formData, 'items')))
  } catch {
    items = []
  }

  return {
    retailer_id: formValue(formData, 'retailer_id'),
    payment_status: formValue(formData, 'payment_status') || 'unpaid',
    delivery_status: formValue(formData, 'delivery_status') || 'pending',
    items,
  }
}

export async function createOrder(
  _previousState: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const parsed = orderSchema.safeParse(orderPayload(formData))

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const payload = buildOrderPayload(parsed.data.retailer_id, parsed.data.items)
  const supabase = await createClient()
  const { error } = await supabase.rpc('create_order_with_items', {
    p_retailer_id: payload.retailer_id,
    p_items: payload.items,
    p_payment_status: parsed.data.payment_status,
    p_delivery_status: parsed.data.delivery_status,
  })

  if (error) {
    return { status: 'error', message: mapCreateOrderRpcError(error.message) }
  }

  revalidatePath('/orders')
  return { status: 'success', message: 'Order created.' }
}

export async function cancelOrder(orderId: string): Promise<OrderActionState> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('cancel_order', { p_order_id: orderId })

  if (error) {
    return { status: 'error', message: mapCancelOrderRpcError(error.message) }
  }

  revalidatePath('/orders')
  return {
    status: 'success',
    message: data === false ? 'Order was already cancelled.' : 'Order cancelled.',
  }
}

function mapCreateOrderRpcError(message: string) {
  if (message.includes('insufficient stock for product')) {
    return 'One or more products do not have enough stock for this order.'
  }

  if (message.includes('duplicate products are not allowed')) {
    return 'Each product can appear only once in an order.'
  }

  if (message.includes('retailer is blocked or does not exist')) {
    return 'This retailer is not available for new orders.'
  }

  if (message.includes('inactive product')) {
    return 'One or more products are no longer available for ordering.'
  }

  return 'Unable to save this order. Please try again.'
}

function mapCancelOrderRpcError(message: string) {
  if (message.includes('does not exist')) {
    return 'This order could not be found.'
  }

  return 'Unable to cancel this order. Please try again.'
}
