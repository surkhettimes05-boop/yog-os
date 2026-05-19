import { createElement } from 'react'
import { render, screen } from '@testing-library/react'
import { OperationsFeedTimeline } from '@/features/operations-feed/operations-feed-timeline'
import { PinnedOperationalInsights } from '@/features/operations-feed/pinned-insights'
import { listOperationsFeedEntries } from '@/features/operations-feed/queries'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

const feedEntries = [
  {
    id: 'feed-1',
    category: 'retailer_feedback' as const,
    title: 'Boudha retailer wants smaller cartons',
    summary: 'Shelf space is tight, but repeat pull is strong.',
    related_module: 'retailers',
    priority: 'high' as const,
    tags: ['boudha', 'carton', 'repeat'],
    created_by: 'Founder',
    created_at: '2026-05-19T08:00:00.000Z',
  },
  {
    id: 'feed-2',
    category: 'field_observation' as const,
    title: 'Pokhara canteen students share packs',
    summary: 'One pack is being shared by three students during lunch.',
    related_module: 'field_reports',
    priority: 'medium' as const,
    tags: ['pokhara', 'canteen'],
    created_by: 'Ops',
    created_at: '2026-05-19T07:00:00.000Z',
  },
]

describe('operations feed workspace', () => {
  beforeEach(() => {
    vi.mocked(createClient).mockReset()
  })

  it('renders a readable recent activity timeline', () => {
    render(createElement(OperationsFeedTimeline, { entries: feedEntries }))

    expect(screen.getByRole('heading', { name: 'Recent activity timeline' })).toBeInTheDocument()
    expect(screen.getByText('Boudha retailer wants smaller cartons')).toBeInTheDocument()
    expect(screen.getByText('Shelf space is tight, but repeat pull is strong.')).toBeInTheDocument()
    expect(screen.getByText('retailer feedback')).toBeInTheDocument()
    expect(screen.getByText('high')).toBeInTheDocument()
  })

  it('uses high priority entries as pinned operational insights', () => {
    render(createElement(PinnedOperationalInsights, { entries: feedEntries }))

    expect(screen.getByRole('heading', { name: 'Pinned operational insights' })).toBeInTheDocument()
    expect(screen.getByText('Boudha retailer wants smaller cartons')).toBeInTheDocument()
    expect(screen.queryByText('Pokhara canteen students share packs')).not.toBeInTheDocument()
  })

  it('applies category, priority, and keyword filters in the query layer', async () => {
    const order = vi.fn().mockResolvedValue({ data: feedEntries, error: null })
    const or = vi.fn().mockReturnValue({ order })
    const priorityEq = vi.fn().mockReturnValue({ or })
    const categoryEq = vi.fn().mockReturnValue({ eq: priorityEq })
    const select = vi.fn().mockReturnValue({ eq: categoryEq })
    const from = vi.fn().mockReturnValue({ select })
    vi.mocked(createClient).mockResolvedValue({ from } as never)

    await expect(
      listOperationsFeedEntries({ category: 'retailer_feedback', priority: 'high', q: 'carton' }),
    ).resolves.toEqual(feedEntries)

    expect(from).toHaveBeenCalledWith('operations_feed')
    expect(categoryEq).toHaveBeenCalledWith('category', 'retailer_feedback')
    expect(priorityEq).toHaveBeenCalledWith('priority', 'high')
    expect(or).toHaveBeenCalledWith('title.ilike.%carton%,summary.ilike.%carton%,related_module.ilike.%carton%,created_by.ilike.%carton%')
  })

  it('ignores invalid select filters and normalizes comma-heavy search text', async () => {
    const order = vi.fn().mockResolvedValue({ data: [], error: null })
    const or = vi.fn().mockReturnValue({ order })
    const select = vi.fn().mockReturnValue({ or })
    const from = vi.fn().mockReturnValue({ select })
    vi.mocked(createClient).mockResolvedValue({ from } as never)

    await expect(
      listOperationsFeedEntries({ category: 'bad-category' as never, priority: 'urgent' as never, q: 'Boudha, carton' }),
    ).resolves.toEqual([])

    expect(or).toHaveBeenCalledWith(
      'title.ilike.%Boudha carton%,summary.ilike.%Boudha carton%,related_module.ilike.%Boudha carton%,created_by.ilike.%Boudha carton%',
    )
  })
})
