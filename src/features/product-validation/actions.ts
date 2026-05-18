'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import {
  consumptionObservationSchema,
  flavorVersionSchema,
  packagingTestSchema,
  reorderAnalysisSchema,
} from '@/lib/validation'

export type ProductValidationActionState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  fieldErrors?: Record<string, string[]>
}

function invalid(fieldErrors: Record<string, string[] | undefined>): ProductValidationActionState {
  return {
    status: 'error',
    message: 'Please correct the highlighted fields.',
    fieldErrors: Object.fromEntries(
      Object.entries(fieldErrors).filter((entry): entry is [string, string[]] => Boolean(entry[1])),
    ),
  }
}

async function insert(table: string, payload: object, successMessage: string) {
  const supabase = await createClient()
  const { error } = await supabase.from(table).insert(payload)
  if (error) return { status: 'error' as const, message: error.message }
  revalidatePath('/product-validation')
  return { status: 'success' as const, message: successMessage }
}

export async function createFlavorVersion(_state: ProductValidationActionState, formData: FormData) {
  const parsed = flavorVersionSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return invalid(parsed.error.flatten().fieldErrors)
  return insert('flavor_versions', parsed.data, 'Flavor version saved.')
}

export async function createConsumptionObservation(_state: ProductValidationActionState, formData: FormData) {
  const parsed = consumptionObservationSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return invalid(parsed.error.flatten().fieldErrors)
  return insert('consumption_observations', parsed.data, 'Consumption observation saved.')
}

export async function createPackagingTest(_state: ProductValidationActionState, formData: FormData) {
  const parsed = packagingTestSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return invalid(parsed.error.flatten().fieldErrors)
  return insert('packaging_tests', parsed.data, 'Packaging test saved.')
}

export async function createReorderAnalysis(_state: ProductValidationActionState, formData: FormData) {
  const parsed = reorderAnalysisSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return invalid(parsed.error.flatten().fieldErrors)
  return insert('reorder_analysis', parsed.data, 'Reorder analysis saved.')
}
