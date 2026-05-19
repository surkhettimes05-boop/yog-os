import 'server-only'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function requireUser() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims().catch(() => ({ data: { claims: null } }))
  const claims = data?.claims

  if (!claims) {
    redirect('/login')
  }

  return claims
}
