import { createElement } from 'react'
import { render, screen } from '@testing-library/react'
import { KpiCards } from '@/features/dashboard/kpi-cards'
import { LowStockList } from '@/features/dashboard/low-stock-list'
import {
  calculateInventoryValue,
  getDashboardMetrics,
  listLowStockProducts,
} from '@/features/dashboard/queries'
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
  mrp: 20,
  cost_price: 10,
  selling_price: 15,
  stock_quantity: 4,
  low_stock_threshold: 10,
  status: 'active' as const,
}

describe('dashboard helpers', () => {
  it('sums cost price times stock quantity for inventory value', () => {
    expect(
      calculateInventoryValue([
        { cost_price: 10, stock_quantity: 5 },
        { cost_price: 20, stock_quantity: 2 },
      ]),
    ).toBe(90)
  })
})

describe('dashboard queries', () => {
  beforeEach(() => {
    vi.mocked(createClient).mockReset()
  })

  it('returns counts, non-cancelled revenue, and inventory value', async () => {
    const retailerSelect = vi.fn().mockResolvedValue({ count: 3, error: null })
    const productSelect = vi.fn().mockResolvedValue({
      count: 2,
      data: [
        { cost_price: 10, stock_quantity: 5, low_stock_threshold: 5 },
        { cost_price: 20, stock_quantity: 2, low_stock_threshold: 1 },
      ],
      error: null,
    })
    const orderCountSelect = vi.fn().mockResolvedValue({ count: 5, error: null })
    const revenueNeq = vi.fn().mockResolvedValue({
      data: [{ total_amount: 30 }, { total_amount: 20 }],
      error: null,
    })
    const revenueSelect = vi.fn().mockReturnValue({ neq: revenueNeq })
    const ordersFrom = vi
      .fn()
      .mockReturnValueOnce({ select: orderCountSelect })
      .mockReturnValueOnce({ select: revenueSelect })

    vi.mocked(createClient).mockResolvedValue({
      from: vi.fn((table: string) => {
        if (table === 'retailers') return { select: retailerSelect }
        if (table === 'products') return { select: productSelect }
        return ordersFrom()
      }),
    } as never)

    await expect(getDashboardMetrics()).resolves.toEqual({
      totalRetailers: 3,
      totalProducts: 2,
      totalOrders: 5,
      totalRevenue: 50,
      totalInventoryValue: 90,
      lowStockProducts: 1,
    })
    expect(revenueNeq).toHaveBeenCalledWith('delivery_status', 'cancelled')
  })

  it('filters low-stock products using each product threshold', async () => {
    const orderBySku = vi.fn().mockResolvedValue({ data: [lowStockProduct], error: null })
    const orderByName = vi.fn().mockReturnValue({ order: orderBySku })
    const filter = vi.fn().mockReturnValue({ order: orderByName })
    const select = vi.fn().mockReturnValue({ filter })

    vi.mocked(createClient).mockResolvedValue({
      from: vi.fn().mockReturnValue({ select }),
    } as never)

    await expect(listLowStockProducts()).resolves.toEqual([lowStockProduct])
    expect(filter).toHaveBeenCalledWith('stock_quantity', 'lte', 'low_stock_threshold')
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
