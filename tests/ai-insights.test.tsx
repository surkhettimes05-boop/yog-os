import { render, screen } from '@testing-library/react'
import { AiInsightTable } from '@/features/ai-insights/ai-insight-table'
import { listAiInsights } from '@/features/ai-insights/queries'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

describe('ai insights', () => {
  beforeEach(() => {
    vi.mocked(createClient).mockReset()
  })

  it('renders insights and archive controls', () => {
    render(<AiInsightTable insights={[{ id:'1', insight_type:'market', title:'Pack insight', summary:'Summary', recommendation:'Test smaller pack', priority:'high', source_module:'manual', archived_at:null }]} />)
    expect(screen.getByText('Pack insight')).toBeInTheDocument()
    expect(screen.getByText('Archive')).toBeInTheDocument()
  })

  it('ignores invalid priority filters from URLs', async () => {
    const order = vi.fn().mockResolvedValue({ data: [], error: null })
    const is = vi.fn().mockReturnValue({ order })
    const select = vi.fn().mockReturnValue({ is })
    const from = vi.fn().mockReturnValue({ select })
    vi.mocked(createClient).mockResolvedValue({ from } as never)

    await expect(listAiInsights('urgent' as never)).resolves.toEqual([])
  })
})
