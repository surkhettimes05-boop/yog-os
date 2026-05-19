import { createElement } from 'react'
import { render, screen } from '@testing-library/react'
import { KpiCards } from '@/features/dashboard/kpi-cards'
import { LowStockList } from '@/features/dashboard/low-stock-list'
import { DelayedPaymentList } from '@/features/dashboard/delayed-payment-list'
import {
  getDashboardMetrics,
  getDashboardValidationSummary,
  listDelayedPaymentOrders,
  listLowStockProducts,
  listDashboardOperationsFeed,
} from '@/features/dashboard/queries'
import { ValidationSummaryCards } from '@/features/dashboard/validation-summary-cards'
import { OperationsFeedSummary } from '@/features/dashboard/operations-feed-summary'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

const lowStockProduct = {
  id: 'product-1',
  sku: 'YOG-001',
  name: 'Masala Mix',
  flavor: 'Masala',
  pack_size: '50g',
  stock_quantity: 4,
  low_stock_threshold: 10,
  status: 'active' as const,
}

describe('dashboard queries', () => {
  beforeEach(() => {
    vi.mocked(createClient).mockReset()
  })

  it('maps the dashboard summary view into dashboard metric names', async () => {
    const single = vi.fn().mockResolvedValue({
        data: {
        open_orders: 5,
        delayed_payment_count: 2,
        low_stock_count: 1,
        inactive_retailer_count: 3,
      },
      error: null,
    })
    const select = vi.fn().mockReturnValue({ single })
    const from = vi.fn().mockReturnValue({ select })

    vi.mocked(createClient).mockResolvedValue({
      from,
    } as never)

    await expect(getDashboardMetrics()).resolves.toEqual({
      openOrders: 5,
      delayedPayments: 2,
      lowStockProducts: 1,
      inactiveRetailers: 3,
    })
    expect(from).toHaveBeenCalledWith('dashboard_summary')
  })

  it('reads delayed payment orders for operator alerts', async () => {
    const delayedOrder = {
      id: 'order-1',
      order_date: '2026-04-01',
      payment_status: 'unpaid',
      total_amount: 1200,
      retailers: [{ shop_name: 'Shrestha Kirana', location: 'Kathmandu' }],
    }
    const order = vi.fn().mockResolvedValue({ data: [delayedOrder], error: null })
    const neq = vi.fn().mockReturnValue({ order })
    const gte = vi.fn().mockReturnValue({ neq })
    const inFilter = vi.fn().mockReturnValue({ gte })
    const select = vi.fn().mockReturnValue({ in: inFilter })
    const from = vi.fn().mockReturnValue({ select })
    vi.mocked(createClient).mockResolvedValue({ from } as never)

    await expect(listDelayedPaymentOrders({ dateFrom: '2026-05-01' })).resolves.toEqual([delayedOrder])
  })

  it('uses an inner retailer relation so retailer filters exclude non-matching orders', async () => {
    const order = vi.fn().mockResolvedValue({ data: [], error: null })
    const neq = vi.fn().mockReturnValue({ order })
    const eq = vi.fn().mockReturnValue({ neq })
    const inFilter = vi.fn().mockReturnValue({ eq })
    const select = vi.fn().mockReturnValue({ in: inFilter })
    const from = vi.fn().mockReturnValue({ select })
    vi.mocked(createClient).mockResolvedValue({ from } as never)

    await listDelayedPaymentOrders({ city: 'Kathmandu' })

    expect(select).toHaveBeenCalledWith(
      'id, order_date, payment_status, total_amount, retailers!inner(shop_name, location, shop_type)',
    )
  })

  it('reads low-stock products from the low-stock view', async () => {
    const orderBySku = vi.fn().mockResolvedValue({ data: [lowStockProduct], error: null })
    const orderByName = vi.fn().mockReturnValue({ order: orderBySku })
    const select = vi.fn().mockReturnValue({ order: orderByName })
    const from = vi.fn().mockReturnValue({ select })

    vi.mocked(createClient).mockResolvedValue({
      from,
    } as never)

    await expect(listLowStockProducts()).resolves.toEqual([lowStockProduct])
    expect(from).toHaveBeenCalledWith('low_stock_products')
  })

  it('reads latest operations feed signals for dashboard surfacing', async () => {
    const entries = [
      {
        id: 'feed-1',
        category: 'founder_note',
        title: 'Founder saw reorder drop in Boudha',
        summary: 'Follow up before weekend dispatch.',
        related_module: 'operations-feed',
        priority: 'high',
        tags: ['founder', 'boudha'],
        created_by: 'Founder',
        created_at: '2026-05-19T08:00:00.000Z',
      },
    ]
    const limit = vi.fn().mockResolvedValue({ data: entries, error: null })
    const order = vi.fn().mockReturnValue({ limit })
    const select = vi.fn().mockReturnValue({ order })
    const from = vi.fn().mockReturnValue({ select })
    vi.mocked(createClient).mockResolvedValue({ from } as never)

    await expect(listDashboardOperationsFeed()).resolves.toEqual(entries)
    expect(from).toHaveBeenCalledWith('operations_feed')
    expect(order).toHaveBeenCalledWith('created_at', { ascending: false })
    expect(limit).toHaveBeenCalledWith(8)
  })

  it('maps validation dashboard summary signals for global surfacing', async () => {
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
    const from = vi.fn().mockReturnValue({ select })
    vi.mocked(createClient).mockResolvedValue({ from } as never)

    await expect(getDashboardValidationSummary()).resolves.toEqual({
      bestPerformingFlavor: 'Masala Crunch v2',
      fastestReorderProduct: 'Masala Crunch',
      packagingIssueCount: 3,
      strongestRepeatRetailer: 'Shrestha Kirana',
    })
    expect(from).toHaveBeenCalledWith('validation_dashboard_summary')
  })
})

describe('dashboard UI', () => {
  it('renders the required KPI cards', () => {
    render(
      createElement(KpiCards, {
        metrics: {
          openOrders: 4,
          delayedPayments: 2,
          lowStockProducts: 1,
          inactiveRetailers: 3,
        },
      }),
    )

    expect(screen.getByText('Open orders')).toBeInTheDocument()
    expect(screen.getByText('Delayed payments')).toBeInTheDocument()
    expect(screen.getByText('Low-stock products')).toBeInTheDocument()
    expect(screen.getByText('Inactive retailers')).toBeInTheDocument()
  })

  it('renders low-stock products with their per-product thresholds', () => {
    render(createElement(LowStockList, { products: [lowStockProduct] }))

    expect(screen.getByText('Masala Mix')).toBeInTheDocument()
    expect(screen.getByText('4 in stock')).toBeInTheDocument()
    expect(screen.getByText('Threshold 10')).toBeInTheDocument()
  })

  it('renders delayed payments even when a filtered retailer relation is missing', () => {
    render(
      createElement(DelayedPaymentList, {
        orders: [
          {
            id: 'order-1',
            order_date: '2026-05-08',
            payment_status: 'partial',
            total_amount: 1200,
            retailers: null,
          },
        ],
      }),
    )

    expect(screen.getByText('Unknown retailer')).toBeInTheDocument()
  })

  it('renders delayed payment retailer names from Supabase relation objects', () => {
    render(
      createElement(DelayedPaymentList, {
        orders: [
          {
            id: 'order-1',
            order_date: '2026-05-08',
            payment_status: 'partial',
            total_amount: 1200,
            retailers: { shop_name: 'Shrestha Kirana', location: 'Kathmandu' },
          },
        ],
      }),
    )

    expect(screen.getByText('Shrestha Kirana')).toBeInTheDocument()
  })

  it('renders latest operations signals, high-priority issues, and founder observations', () => {
    render(
      createElement(OperationsFeedSummary, {
        entries: [
          {
            id: 'feed-1',
            category: 'founder_note',
            title: 'Founder saw reorder drop in Boudha',
            summary: 'Follow up before weekend dispatch.',
            related_module: 'orders',
            priority: 'high',
            tags: ['founder', 'boudha'],
            created_by: 'Founder',
            created_at: '2026-05-19T08:00:00.000Z',
          },
          {
            id: 'feed-2',
            category: 'packaging_issue',
            title: 'Seal weakness after scooter delivery',
            summary: 'Two packs showed corner stress.',
            related_module: 'inventory',
            priority: 'medium',
            tags: ['packaging'],
            created_by: 'Ops',
            created_at: '2026-05-19T07:00:00.000Z',
          },
        ],
      }),
    )

    expect(screen.getByRole('heading', { name: 'Latest operational signals' })).toBeInTheDocument()
    expect(screen.getAllByText('Founder saw reorder drop in Boudha').length).toBeGreaterThan(0)
    expect(screen.getByText('Highest priority issues')).toBeInTheDocument()
    expect(screen.getByText('Recent founder observations')).toBeInTheDocument()
  })

  it('renders compact product validation signals for operator attention', () => {
    render(
      createElement(ValidationSummaryCards, {
        summary: {
          bestPerformingFlavor: 'Masala Crunch v2',
          fastestReorderProduct: 'Masala Crunch',
          packagingIssueCount: 3,
          strongestRepeatRetailer: 'Shrestha Kirana',
        },
      }),
    )

    expect(screen.getByText('Best performing flavor')).toBeInTheDocument()
    expect(screen.getByText('Masala Crunch v2')).toBeInTheDocument()
    expect(screen.getByText('Fastest reorder product')).toBeInTheDocument()
    expect(screen.getByText('Masala Crunch')).toBeInTheDocument()
    expect(screen.getByText('Packaging issues')).toBeInTheDocument()
    expect(screen.getByText('3 open signals')).toBeInTheDocument()
    expect(screen.getByText('Shrestha Kirana')).toBeInTheDocument()
  })
})


