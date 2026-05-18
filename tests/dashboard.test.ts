import { createElement } from 'react'
import { render, screen } from '@testing-library/react'
import { KpiCards } from '@/features/dashboard/kpi-cards'
import { LowStockList } from '@/features/dashboard/low-stock-list'
import { getDashboardMetrics, listLowStockProducts } from '@/features/dashboard/queries'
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
        total_retailers: 3,
        total_products: 2,
        total_orders: 5,
        total_revenue: 50,
        total_inventory_value: 90,
        low_stock_count: 1,
      },
      error: null,
    })
    const select = vi.fn().mockReturnValue({ single })
    const from = vi.fn().mockReturnValue({ select })

    vi.mocked(createClient).mockResolvedValue({
      from,
    } as never)

    await expect(getDashboardMetrics()).resolves.toEqual({
      totalRetailers: 3,
      totalProducts: 2,
      totalOrders: 5,
      totalRevenue: 50,
      totalInventoryValue: 90,
      lowStockProducts: 1,
    })
    expect(from).toHaveBeenCalledWith('dashboard_summary')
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
})

describe('dashboard UI', () => {
  it('renders the required KPI cards', () => {
    render(
      createElement(KpiCards, {
        metrics: {
          totalRetailers: 3,
          totalProducts: 2,
          totalOrders: 4,
          totalRevenue: 50,
          totalInventoryValue: 90,
          lowStockProducts: 1,
        },
      }),
    )

    expect(screen.getByText('Total retailers')).toBeInTheDocument()
    expect(screen.getByText('Total products')).toBeInTheDocument()
    expect(screen.getByText('Total orders')).toBeInTheDocument()
    expect(screen.getByText('Total revenue')).toBeInTheDocument()
    expect(screen.getByText('Inventory value')).toBeInTheDocument()
    expect(screen.getByText('Low-stock products')).toBeInTheDocument()
  })

  it('renders low-stock products with their per-product thresholds', () => {
    render(createElement(LowStockList, { products: [lowStockProduct] }))

    expect(screen.getByText('Masala Mix')).toBeInTheDocument()
    expect(screen.getByText('4 in stock')).toBeInTheDocument()
    expect(screen.getByText('Threshold 10')).toBeInTheDocument()
  })
})
