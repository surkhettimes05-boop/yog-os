import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { updateSession } from '@/lib/supabase/proxy'

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(),
}))

describe('supabase proxy session refresh', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key'
  })

  it('refreshes claims and writes updated cookies to request and response', async () => {
    let setAll:
      | ((cookies: Array<{ name: string; value: string; options: { path: string } }>) => void)
      | undefined
    const getClaims = vi.fn().mockResolvedValue({ data: { claims: { sub: 'user-1' } } })

    vi.mocked(createServerClient).mockImplementation((...args) => {
      setAll = args[2].cookies.setAll
      return { auth: { getClaims } } as never
    })

    const request = new NextRequest('http://localhost/dashboard')
    const responsePromise = updateSession(request)
    setAll?.([{ name: 'sb-token', value: 'fresh', options: { path: '/' } }])
    const response = await responsePromise

    expect(getClaims).toHaveBeenCalled()
    expect(request.cookies.get('sb-token')?.value).toBe('fresh')
    expect(response.cookies.get('sb-token')?.value).toBe('fresh')
  })

  it('starts with a pass-through response for requests without cookie refreshes', async () => {
    vi.mocked(createServerClient).mockReturnValue({
      auth: { getClaims: vi.fn().mockResolvedValue({ data: { claims: null } }) },
    } as never)

    const response = await updateSession(new NextRequest('http://localhost/login'))

    expect(response).toBeInstanceOf(NextResponse)
  })
})
