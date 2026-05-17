import { render, screen } from '@testing-library/react'
import { redirect } from 'next/navigation'
import LoginPage from '@/app/login/page'
import AppLayout from '@/app/(app)/layout'
import { requireUser } from '@/lib/auth'
import { createClient as createServerClient } from '@/lib/supabase/server'

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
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
})

describe('auth guard', () => {
  it('redirects unauthenticated users to login', async () => {
    vi.mocked(createServerClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      },
    } as never)

    await requireUser()

    expect(redirect).toHaveBeenCalledWith('/login')
  })
})

describe('authenticated app layout', () => {
  it('renders children inside the shared shell for authenticated users', async () => {
    vi.mocked(createServerClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { email: 'ops@yog.test' } },
        }),
      },
    } as never)

    render(await AppLayout({ children: <p>Dashboard content</p> }))

    expect(screen.getByText(/yog os/i)).toBeInTheDocument()
    expect(screen.getByText(/dashboard content/i)).toBeInTheDocument()
  })
})
