'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { productTestSchema } from '@/lib/validation'

export type ProductTestActionState =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | {
      status: 'error'
      message: string
      fieldErrors?: Partial<Record<keyof z.infer<typeof productTestSchema>, string[]>>
    }

function payload(formData: FormData) {
  return {
    tester_name: formData.get('tester_name') ?? '',
    age_group: formData.get('age_group') ?? '',
    product_id: formData.get('product_id') ?? '',
    version_name: formData.get('version_name') ?? '',
    taste_score: formData.get('taste_score') ?? '',
    crunch_score: formData.get('crunch_score') ?? '',
    spice_score: formData.get('spice_score') ?? '',
    would_buy_again: formData.get('would_buy_again') ?? '',
    comments: formData.get('comments') ?? '',
  }
}

function validationError(error: z.ZodError<z.infer<typeof productTestSchema>>): ProductTestActionState {
  return { status: 'error', message: 'Please correct the highlighted fields.', fieldErrors: error.flatten().fieldErrors }
}

export async function createProductTest(
  _state: ProductTestActionState,
  formData: FormData,
): Promise<ProductTestActionState> {
  const parsed = productTestSchema.safeParse(payload(formData))
  if (!parsed.success) return validationError(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.from('product_tests').insert(parsed.data)
  if (error) return { status: 'error', message: error.message }

  revalidatePath('/product-tests')
  return { status: 'success', message: 'Product test created.' }
}

export async function updateProductTest(
  id: string,
  _state: ProductTestActionState,
  formData: FormData,
): Promise<ProductTestActionState> {
  const parsed = productTestSchema.safeParse(payload(formData))
  if (!parsed.success) return validationError(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.from('product_tests').update(parsed.data).eq('id', id)
  if (error) return { status: 'error', message: error.message }

  revalidatePath('/product-tests')
  return { status: 'success', message: 'Product test updated.' }
}

export async function archiveProductTest(id: string): Promise<ProductTestActionState> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('product_tests')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', id)
  if (error) return { status: 'error', message: error.message }
  revalidatePath('/product-tests')
  return { status: 'success', message: 'Product test archived.' }
}
