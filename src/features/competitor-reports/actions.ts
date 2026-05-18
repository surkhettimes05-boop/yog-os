'use server'
import { revalidatePath } from 'next/cache'
import { competitorReportSchema } from '@/lib/validation'
import { createClient } from '@/lib/supabase/server'

export type CompetitorReportActionState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  fieldErrors?: Record<string, string[]>
}

export async function createCompetitorReport(
  _previousState: CompetitorReportActionState,
  formData: FormData,
): Promise<CompetitorReportActionState> {
  const parsed = competitorReportSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }
  const supabase = await createClient()
  const { error } = await supabase.from('competitor_reports').insert(parsed.data)
  if (error) return { status: 'error', message: error.message }
  revalidatePath('/competitor-reports')
  return { status: 'success', message: 'Competitor report saved.' }
}
