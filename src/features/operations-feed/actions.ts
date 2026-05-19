'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { operationsFeedSchema } from '@/lib/validation'

export type OperationsFeedActionState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  fieldErrors?: Record<string, string[]>
}

export async function createOperationsFeedEntry(
  _state: OperationsFeedActionState,
  formData: FormData,
): Promise<OperationsFeedActionState> {
  const parsed = operationsFeedSchema.safeParse(Object.fromEntries(formData))

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: Object.fromEntries(
        Object.entries(parsed.error.flatten().fieldErrors).filter(
          (entry): entry is [string, string[]] => Boolean(entry[1]),
        ),
      ),
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('operations_feed').insert(parsed.data)
  if (error) return { status: 'error', message: error.message }

  revalidatePath('/operations-feed')
  revalidatePath('/dashboard')
  return { status: 'success', message: 'Operations feed entry saved.' }
}
