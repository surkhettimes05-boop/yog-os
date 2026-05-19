'use server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { fieldReportSchema } from '@/lib/validation'

export type FieldReportActionState =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string; fieldErrors?: Partial<Record<keyof z.infer<typeof fieldReportSchema>, string[]>> }

function payload(formData: FormData) {
  return {
    retailer_id: formData.get('retailer_id') ?? '',
    visit_date: formData.get('visit_date') ?? '',
    competitor_products_seen: formData.get('competitor_products_seen') ?? '',
    retailer_feedback: formData.get('retailer_feedback') ?? '',
    shelf_placement: formData.get('shelf_placement') ?? '',
    next_follow_up_date: formData.get('next_follow_up_date') ?? '',
    notes: formData.get('notes') ?? '',
  }
}

export async function createFieldReport(_state: FieldReportActionState, formData: FormData): Promise<FieldReportActionState> {
  const parsed = fieldReportSchema.safeParse(payload(formData))
  if (!parsed.success) return { status: 'error', message: 'Please correct the highlighted fields.', fieldErrors: parsed.error.flatten().fieldErrors }
  const supabase = await createClient()
  const { error } = await supabase.from('field_reports').insert(parsed.data)
  if (error) return { status: 'error', message: error.message }
  revalidatePath('/field-reports')
  return { status: 'success', message: 'Field report created.' }
}

export async function updateFieldReport(id: string, _state: FieldReportActionState, formData: FormData): Promise<FieldReportActionState> {
  const parsed = fieldReportSchema.safeParse(payload(formData))
  if (!parsed.success) return { status: 'error', message: 'Please correct the highlighted fields.', fieldErrors: parsed.error.flatten().fieldErrors }
  const supabase = await createClient()
  const { error } = await supabase.from('field_reports').update(parsed.data).eq('id', id)
  if (error) return { status: 'error', message: error.message }
  revalidatePath('/field-reports')
  revalidatePath('/product-tests')
  return { status: 'success', message: 'Field report updated.' }
}

export async function archiveFieldReport(id: string): Promise<FieldReportActionState> {
  const supabase = await createClient()
  const { error } = await supabase.from('field_reports').update({ archived_at: new Date().toISOString() }).eq('id', id)
  if (error) return { status: 'error', message: error.message }
  revalidatePath('/field-reports')
  revalidatePath('/product-tests')
  return { status: 'success', message: 'Field report archived.' }
}
