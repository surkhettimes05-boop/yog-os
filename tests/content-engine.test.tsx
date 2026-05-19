import { render, screen } from '@testing-library/react'
import { ContentIdeaTable } from '@/features/content-engine/content-idea-table'
import { listContentIdeas } from '@/features/content-engine/queries'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

describe('content engine', () => {
  beforeEach(() => {
    vi.mocked(createClient).mockReset()
  })

  it('renders content ideas and archive controls', () => {
    render(<ContentIdeaTable ideas={[{ id:'1', title:'Festival reel', platform:'Instagram', content_type:'Reel', hook:'Hook', caption:'Caption', status:'idea', scheduled_date:null, notes:'', archived_at:null }]} />)
    expect(screen.getByText('Festival reel')).toBeInTheDocument()
    expect(screen.getByText('Archive')).toBeInTheDocument()
  })

  it('ignores invalid status filters from URLs', async () => {
    const order = vi.fn().mockResolvedValue({ data: [], error: null })
    const is = vi.fn().mockReturnValue({ order })
    const select = vi.fn().mockReturnValue({ is })
    const from = vi.fn().mockReturnValue({ select })
    vi.mocked(createClient).mockResolvedValue({ from } as never)

    await expect(listContentIdeas('missing-status' as never)).resolves.toEqual([])
    expect(order).not.toHaveBeenCalledWith(expect.objectContaining({ eq: expect.anything() }))
  })
})
