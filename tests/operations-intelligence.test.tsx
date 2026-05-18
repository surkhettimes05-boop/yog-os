import { render, screen } from '@testing-library/react'
import {
  getOperationsIntelligenceMetrics,
  getOperationsValidationSummary,
  listInactiveRetailers,
} from '@/features/operations-intelligence/queries'
import { OperationsKpiCards } from '@/features/operations-intelligence/kpi-cards'
import { InactiveRetailerList } from '@/features/operations-intelligence/inactive-retailer-list'
import { ValidationSignals } from '@/features/operations-intelligence/validation-signals'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({ createClient: vi.fn() }))

describe('operations intelligence', () => {
  beforeEach(() => vi.mocked(createClient).mockReset())

  it('maps analytics views into UI-friendly metric names', async () => {
    const single = vi.fn().mockResolvedValue({
      data: {
        average_reorder_cycle_days: 14,
        repeat_retailer_percentage: 50,
        top_moving_sku: 'YOG-001',
      },
      error: null,
    })
    const select = vi.fn().mockReturnValue({ single })
    vi.mocked(createClient).mockResolvedValue({ from: vi.fn().mockReturnValue({ select }) } as never)

    await expect(getOperationsIntelligenceMetrics()).resolves.toEqual({
      averageReorderCycleDays: 14,
      repeatRetailerPercentage: 50,
      topMovingSku: 'YOG-001',
    })
  })

  it('reads inactive retailers from the inactive retailer view', async () => {
    const retailer = { id: 'retailer-1', shop_name: 'Quiet Store', status: 'inactive' }
    const order = vi.fn().mockResolvedValue({ data: [retailer], error: null })
    const select = vi.fn().mockReturnValue({ order })
    vi.mocked(createClient).mockResolvedValue({ from: vi.fn().mockReturnValue({ select }) } as never)

    await expect(listInactiveRetailers()).resolves.toEqual([retailer])
  })

  it('maps validation summary signals into operational intelligence names', async () => {
    const single = vi.fn().mockResolvedValue({
      data: {
        best_performing_flavor: 'Masala Crunch v2',
        fastest_reorder_product: 'Masala Crunch',
        packaging_issue_count: 3,
        strongest_repeat_retailer: 'Shrestha Kirana',
      },
      error: null,
    })
    const select = vi.fn().mockReturnValue({ single })
    vi.mocked(createClient).mockResolvedValue({
      from: vi.fn().mockReturnValue({ select }),
    } as never)

    await expect(getOperationsValidationSummary()).resolves.toEqual({
      bestPerformingFlavor: 'Masala Crunch v2',
      fastestReorderProduct: 'Masala Crunch',
      packagingIssueCount: 3,
      strongestRepeatRetailer: 'Shrestha Kirana',
    })
  })

  it('renders compact KPIs and inactive retailer alerts', () => {
    render(
      <>
        <OperationsKpiCards
          metrics={{
            averageReorderCycleDays: 14,
            repeatRetailerPercentage: 50,
            topMovingSku: 'YOG-001',
          }}
        />
        <InactiveRetailerList
          retailers={[{ id: 'retailer-1', shop_name: 'Quiet Store', status: 'inactive' }]}
        />
      </>,
    )

    expect(screen.getByText('Average reorder cycle')).toBeInTheDocument()
    expect(screen.getByText('Repeat retailer %')).toBeInTheDocument()
    expect(screen.getByText('Top moving SKU')).toBeInTheDocument()
    expect(screen.getByText('Quiet Store')).toBeInTheDocument()
  })

  it('renders product validation signals without charting', () => {
    render(
      <ValidationSignals
        summary={{
          bestPerformingFlavor: 'Masala Crunch v2',
          fastestReorderProduct: 'Masala Crunch',
          packagingIssueCount: 3,
          strongestRepeatRetailer: 'Shrestha Kirana',
        }}
      />,
    )

    expect(screen.getByText('Validation summary')).toBeInTheDocument()
    expect(screen.getByText('Masala Crunch v2')).toBeInTheDocument()
    expect(screen.getByText('Masala Crunch')).toBeInTheDocument()
    expect(screen.getByText('3 packaging issue signals')).toBeInTheDocument()
    expect(screen.getByText('Shrestha Kirana')).toBeInTheDocument()
  })
})
