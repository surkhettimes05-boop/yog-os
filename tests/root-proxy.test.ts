import type { NextRequest } from 'next/server'
import { proxy } from '../proxy'
import { updateSession } from '@/lib/supabase/proxy'

vi.mock('@/lib/supabase/proxy', () => ({
  updateSession: vi.fn(),
}))

describe('root proxy', () => {
  it('delegates request auth refresh to the Supabase proxy helper', async () => {
    const request = {} as NextRequest
    vi.mocked(updateSession).mockResolvedValue(new Response() as never)

    await proxy(request)

    expect(updateSession).toHaveBeenCalledWith(request)
  })
})
