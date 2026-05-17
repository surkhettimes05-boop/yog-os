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
    return { status: 'error', message: error.message }
  }

  revalidatePath('/orders')
  return { status: 'success', message: 'Order created.' }
}

export async function cancelOrder(orderId: string): Promise<OrderActionState> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('cancel_order', { p_order_id: orderId })

  if (error) {
    return { status: 'error', message: error.message }
  }

  revalidatePath('/orders')
  return {
    status: 'success',
    message: data === false ? 'Order was already cancelled.' : 'Order cancelled.',
  }
}
