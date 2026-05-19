'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'

function getErrorMessage(error: unknown) {
  if (!(error instanceof Error) && (typeof error !== 'object' || error === null)) {
    return 'Unable to sign in'
  }

  const message =
    error instanceof Error
      ? error.message
      : 'message' in error && typeof error.message === 'string'
        ? error.message
        : ''
  const code =
    typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
      ? error.code
      : ''
  const normalized = `${code} ${message}`.toLowerCase()

  if (normalized.includes('missing required environment variable')) {
    return 'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY before signing in.'
  }

  if (normalized.includes('email_not_confirmed') || normalized.includes('email not confirmed')) {
    return 'Email is not confirmed. Confirm this user in Supabase Authentication, then try again.'
  }

  if (normalized.includes('invalid login credentials') || normalized.includes('invalid_credentials')) {
    return 'Invalid credentials. Check the email and password, then try again. Demo accounts must exist in Supabase Authentication. See docs/demo-login.md.'
  }

  return message || 'Unable to sign in'
}

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const formData = new FormData(event.currentTarget)
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
      })

      if (authError) {
        setError(getErrorMessage(authError))
        return
      }

      router.push('/dashboard')
      router.refresh()
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-stone-700" htmlFor="email">
          Email
        </label>
        <Input
          autoComplete="email"
          id="email"
          name="email"
          required
          type="email"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-stone-700" htmlFor="password">
          Password
        </label>
        <Input
          autoComplete="current-password"
          id="password"
          name="password"
          required
          type="password"
        />
      </div>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <Button
        className="w-full"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  )
}
