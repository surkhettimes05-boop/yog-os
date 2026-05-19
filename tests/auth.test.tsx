import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { redirect } from 'next/navigation'
import LoginPage from '@/app/login/page'
import AppLayout from '@/app/(app)/layout'
import { LoginForm } from '@/features/auth/login-form'
import { requireUser } from '@/lib/auth'
import { createClient as createBrowserClient } from '@/lib/supabase/client'
import { createClient as createServerClient } from '@/lib/supabase/server'

const push = vi.fn()
const refresh = vi.fn()

vi.mock('next/navigation', () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`)
  }),
  useRouter: () => ({ push, refresh }),
}))

vi.mock('@/lib/supabase/client', () => ({
  createClient: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

describe('login page', () => {
  it('renders email and password fields', () => {
    render(<LoginPage />)

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
  })

  it('uses shared focus-visible control styling', () => {
    render(<LoginPage />)

    expect(screen.getByLabelText(/email/i)).toHaveClass('focus-visible:ring-2')
    expect(screen.getByRole('button', { name: /sign in/i })).toHaveClass('bg-amber-700')
  })
})

describe('login form', () => {
  const signInWithPassword = vi.fn()

  beforeEach(() => {
    push.mockReset()
    refresh.mockReset()
    signInWithPassword.mockReset()
    vi.mocked(createBrowserClient).mockReturnValue({
      auth: { signInWithPassword },
    } as never)
  })

  it('submits email and password to Supabase and disables while pending', async () => {
    let resolveSignIn: (value: { error: null }) => void = () => undefined
    signInWithPassword.mockReturnValue(
      new Promise((resolve) => {
        resolveSignIn = resolve
      }),
    )

    render(<LoginForm />)
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'ops@yog.test' },
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'secret-pass' },
    })
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)

    expect(signInWithPassword).toHaveBeenCalledWith({
      email: 'ops@yog.test',
      password: 'secret-pass',
    })
    expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()

    resolveSignIn({ error: null })

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/dashboard')
    })
  })

  it('shows invalid credential errors clearly and re-enables submit', async () => {
    signInWithPassword.mockResolvedValue({
      error: { message: 'Invalid login credentials' },
    })

    render(<LoginForm />)
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'ops@yog.test' },
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'wrong-pass' },
    })
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid credentials. Check the email and password, then try again.',
    )
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Demo accounts must exist in Supabase Authentication.',
    )
    expect(await screen.findByRole('alert')).toHaveTextContent('docs/demo-login.md')
    expect(screen.getByRole('button', { name: /sign in/i })).toBeEnabled()
  })

  it('shows missing Supabase environment variable errors clearly', async () => {
    vi.mocked(createBrowserClient).mockImplementation(() => {
      throw new Error('Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL')
    })

    render(<LoginForm />)
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'ops@yog.test' },
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'secret-pass' },
    })
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY before signing in.',
    )
    expect(screen.getByRole('button', { name: /sign in/i })).toBeEnabled()
  })

  it('shows unconfirmed email errors clearly', async () => {
    signInWithPassword.mockResolvedValue({
      error: { code: 'email_not_confirmed', message: 'Email not confirmed' },
    })

    render(<LoginForm />)
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'ops@yog.test' },
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'secret-pass' },
    })
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email is not confirmed. Confirm this user in Supabase Authentication, then try again.',
    )
    expect(screen.getByRole('button', { name: /sign in/i })).toBeEnabled()
  })

  it('shows thrown submit errors and re-enables submit', async () => {
    signInWithPassword.mockRejectedValue(new Error('Network unavailable'))

    render(<LoginForm />)
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'ops@yog.test' },
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'secret-pass' },
    })
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)

    expect(await screen.findByRole('alert')).toHaveTextContent('Network unavailable')
    expect(screen.getByRole('button', { name: /sign in/i })).toBeEnabled()
  })

  it('navigates and refreshes after successful sign in', async () => {
    signInWithPassword.mockResolvedValue({ error: null })

    render(<LoginForm />)
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'ops@yog.test' },
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'secret-pass' },
    })
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/dashboard')
      expect(refresh).toHaveBeenCalled()
    })
  })
})

describe('auth guard', () => {
  it('redirects unauthenticated users to login', async () => {
    vi.mocked(createServerClient).mockResolvedValue({
      auth: {
        getClaims: vi.fn().mockResolvedValue({ data: { claims: null } }),
      },
    } as never)

    await expect(requireUser()).rejects.toThrow('NEXT_REDIRECT:/login')
    expect(redirect).toHaveBeenCalledWith('/login')
  })

  it('redirects users with expired or invalid auth cookies to login', async () => {
    vi.mocked(createServerClient).mockResolvedValue({
      auth: {
        getClaims: vi.fn().mockRejectedValue(new Error('JWT has expired')),
      },
    } as never)

    await expect(requireUser()).rejects.toThrow('NEXT_REDIRECT:/login')
    expect(redirect).toHaveBeenCalledWith('/login')
  })

  it('returns verified claims for authenticated users', async () => {
    const claims = { sub: 'user-1', email: 'ops@yog.test' }
    vi.mocked(createServerClient).mockResolvedValue({
      auth: {
        getClaims: vi.fn().mockResolvedValue({ data: { claims } }),
      },
    } as never)

    await expect(requireUser()).resolves.toEqual(claims)
  })
})

describe('authenticated app layout', () => {
  it('renders children inside the shared shell for authenticated users', async () => {
    vi.mocked(createServerClient).mockResolvedValue({
      auth: {
        getClaims: vi.fn().mockResolvedValue({
          data: { claims: { sub: 'user-1', email: 'ops@yog.test' } },
        }),
      },
    } as never)

    render(await AppLayout({ children: <p>Dashboard content</p> }))

    expect(screen.getByText(/yog os/i)).toBeInTheDocument()
    expect(screen.getByText(/dashboard content/i)).toBeInTheDocument()
  })
})
