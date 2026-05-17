'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { retailerSchema } from '@/lib/validation'
import { z } from 'zod'

const retailerStatusSchema = z.enum(['active', 'inactive', 'blocked'])

export type RetailerActionState =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | {
      status: 'error'
      message: string
      fieldErrors?: Partial<Record<keyof z.infer<typeof retailerSchema>, string[]>>
    }

function formValue(formData: FormData, key: string) {
  return formData.get(key) ?? ''
}

function retailerPayload(formData: FormData) {
  return {
    shop_name: formValue(formData, 'shop_name'),
    owner_name: formValue(formData, 'owner_name'),
    phone: formValue(formData, 'phone'),
    location: formValue(formData, 'location'),
    shop_type: formValue(formData, 'shop_type'),
    notes: formValue(formData, 'notes'),
    status: formValue(formData, 'status'),
  }
}

function validationError(
  errors: z.ZodError<z.infer<typeof retailerSchema>>,
): RetailerActionState {
  return {
    status: 'error',
    message: 'Please correct the highlighted fields.',
    fieldErrors: errors.flatten().fieldErrors,
  }
}

export async function createRetailer(
  _previousState: RetailerActionState,
  formData: FormData,
): Promise<RetailerActionState> {
  const parsed = retailerSchema.safeParse(retailerPayload(formData))

  if (!parsed.success) {
    return validationError(parsed.error)
  }

  const supabase = await createClient()
  const { error } = await supabase.from('retailers').insert(parsed.data)

  if (error) {
    return { status: 'error', message: error.message }
  }

  revalidatePath('/retailers')
  return { status: 'success', message: 'Retailer created.' }
}

export async function updateRetailer(
  id: string,
  _previousState: RetailerActionState,
  formData: FormData,
): Promise<RetailerActionState> {
  const parsed = retailerSchema.safeParse(retailerPayload(formData))

  if (!parsed.success) {
    return validationError(parsed.error)
  }

  const supabase = await createClient()
  const { error } = await supabase.from('retailers').update(parsed.data).eq('id', id)

  if (error) {
    return { status: 'error', message: error.message }
  }

  revalidatePath('/retailers')
  return { status: 'success', message: 'Retailer updated.' }
}

export async function setRetailerStatus(
  id: string,
  status: unknown,
): Promise<RetailerActionState> {
  const parsedStatus = retailerStatusSchema.safeParse(status)

  if (!parsedStatus.success) {
    return { status: 'error', message: 'Invalid retailer status.' }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('retailers')
    .update({ status: parsedStatus.data })
    .eq('id', id)

  if (error) {
    return { status: 'error', message: error.message }
  }

  revalidatePath('/retailers')
  const messages = {
    active: 'Retailer activated.',
    inactive: 'Retailer deactivated.',
    blocked: 'Retailer blocked.',
  }
  return { status: 'success', message: messages[parsedStatus.data] }
}
