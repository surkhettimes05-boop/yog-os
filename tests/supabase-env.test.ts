describe('Supabase env', () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const originalKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  afterEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalKey
    vi.resetModules()
  })

  it('fails clearly when required values are missing', async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key'
    const { getSupabaseEnv } = await import('@/lib/supabase/env')

    expect(() => getSupabaseEnv()).toThrow(
      'Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL',
    )
  })
})
