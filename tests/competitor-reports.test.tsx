import { render, screen } from '@testing-library/react'
import { createCompetitorReport } from '@/features/competitor-reports/actions'
import { CompetitorReportForm } from '@/features/competitor-reports/competitor-report-form'
import { CompetitorReportTable } from '@/features/competitor-reports/competitor-report-table'
import { listCompetitorReports } from '@/features/competitor-reports/queries'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({ createClient: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

const retailer = { id: 'retailer-1', shop_name: 'Shrestha Kirana' }
const report = {
  id: 'report-1',
  retailer_id: 'retailer-1',
  competitor_brand: 'Brand X',
  product_name: 'Masala Chips',
  price: 25,
  shelf_visibility: 'eye_level',
  retailer_feedback: 'Selling fast',
  notes: '',
  created_at: '2026-05-18T00:00:00Z',
  retailers: retailer,
}

describe('competitor reports workflow', () => {
  beforeEach(() => vi.mocked(createClient).mockReset())

  it('creates competitor reports from validated payloads', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null })
    vi.mocked(createClient).mockResolvedValue({ from: vi.fn().mockReturnValue({ insert }) } as never)

    await expect(createCompetitorReport({ status: 'idle' }, competitorFormData())).resolves.toEqual({
      status: 'success',
      message: 'Competitor report saved.',
    })
  })

  it('renders the capture form and recent reports', () => {
    render(
      <>
        <CompetitorReportForm retailers={[retailer]} />
        <CompetitorReportTable reports={[report]} />
      </>,
    )

    expect(screen.getByRole('button', { name: /save report/i })).toBeInTheDocument()
    expect(screen.getByText('Brand X')).toBeInTheDocument()
    expect(screen.getAllByText('Shrestha Kirana').length).toBeGreaterThan(0)
  })

  it('reads competitor reports from the database', async () => {
    const order = vi.fn().mockResolvedValue({ data: [report], error: null })
    const select = vi.fn().mockReturnValue({ order })
    vi.mocked(createClient).mockResolvedValue({ from: vi.fn().mockReturnValue({ select }) } as never)

    await expect(listCompetitorReports()).resolves.toEqual([report])
  })
})

function competitorFormData() {
  const formData = new FormData()
  Object.entries({
    retailer_id: 'retailer-1',
    competitor_brand: 'Brand X',
    product_name: 'Masala Chips',
    price: '25',
    shelf_visibility: 'eye_level',
    retailer_feedback: 'Selling fast',
    notes: '',
  }).forEach(([key, value]) => formData.set(key, value))
  return formData
}
