'use server'

import { revalidatePath } from 'next/cache'
import { batchSchema, inventoryMovementSchema } from '@/lib/validation'
import { createClient } from '@/lib/supabase/server'

export type InventoryActionState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  fieldErrors?: Record<string, string[]>
}

function fieldErrors(error: { flatten: () => { fieldErrors: Record<string, string[]> } }) {
  return error.flatten().fieldErrors
}

export async function createBatch(
  _previousState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  const parsed = batchSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: 'error', message: 'Please correct the highlighted fields.', fieldErrors: fieldErrors(parsed.error) }
  }
  const supabase = await createClient()
  const { error } = await supabase.from('batches').insert(parsed.data)
  if (error) return { status: 'error', message: error.message }
  revalidatePath('/inventory')
  return { status: 'success', message: 'Batch created.' }
}

export async function createInventoryMovement(
  _previousState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  const parsed = inventoryMovementSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: 'error', message: 'Please correct the highlighted fields.', fieldErrors: fieldErrors(parsed.error) }
  }
  const supabase = await createClient()
  const { error } = await supabase.from('inventory_movements').insert(parsed.data)
  if (error) return { status: 'error', message: error.message }
  revalidatePath('/inventory')
  return { status: 'success', message: 'Inventory movement recorded.' }
}
