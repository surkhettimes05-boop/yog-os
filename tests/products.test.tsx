import { render, screen } from '@testing-library/react'
import { ProductForm } from '@/features/products/product-form'
import { ProductTable } from '@/features/products/product-table'
import { listActiveProducts } from '@/features/products/queries'
import { productSchema } from '@/lib/validation'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

const masalaMix = {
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

describe('product schema', () => {
  it('rejects negative stock', () => {
    const result = productSchema.safeParse({
      sku: 'YOG-001',
      name: 'Masala Mix',
      flavor: 'Masala',
      pack_size: '50g',
      mrp: 20,
      cost_price: 10,
      selling_price: 15,
      stock_quantity: -1,
      low_stock_threshold: 10,
      status: 'active',
    })

    expect(result.success).toBe(false)
  })

  it('coerces valid product form values into database-friendly numbers', () => {
    const result = productSchema.parse({
      sku: ' YOG-001 ',
      name: ' Masala Mix ',
      flavor: ' Masala ',
      pack_size: ' 50g ',
      mrp: '20',
      cost_price: '10',
      selling_price: '15',
      stock_quantity: '4',
      low_stock_threshold: '10',
      status: 'active',
    })

    expect(result).toEqual({
      sku: 'YOG-001',
      name: 'Masala Mix',
      flavor: 'Masala',
      pack_size: '50g',
      mrp: 20,
      cost_price: 10,
      selling_price: 15,
      stock_quantity: 4,
      low_stock_threshold: 10,
      status: 'active',
    })
  })
})

describe('product table', () => {
  it('visually highlights products at or below their low stock threshold', () => {
    render(<ProductTable products={[masalaMix]} />)

    const row = screen.getByText('Masala Mix').closest('tr')
    expect(screen.getByText('Low stock')).toBeInTheDocument()
    expect(row).toHaveClass('bg-amber-50')
  })

  it('shows inactive products as inactive instead of deleting them from the list', () => {
    render(<ProductTable products={[{ ...masalaMix, status: 'inactive' }]} />)

    expect(screen.getAllByText(/^inactive$/i)[0]).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /activate/i })).toBeInTheDocument()
  })
})

describe('product form', () => {
  it('keeps existing stock quantity read-only on edit', () => {
    render(<ProductForm product={masalaMix} />)

    expect(screen.getByLabelText(/stock quantity/i)).toHaveAttribute('readonly')
    expect(screen.getByText(/managed by inventory transactions/i)).toBeInTheDocument()
  })
})

describe('product queries', () => {
  it('filters active products for future order selection', async () => {
    const secondOrder = vi.fn().mockResolvedValue({ data: [masalaMix], error: null })
    const order = vi.fn().mockReturnValue({ order: secondOrder })
    const eq = vi.fn().mockReturnValue({ order })
    const select = vi.fn().mockReturnValue({ eq })
    vi.mocked(createClient).mockResolvedValue({
      from: vi.fn().mockReturnValue({ select }),
    } as never)

    await expect(listActiveProducts()).resolves.toEqual([masalaMix])
    expect(eq).toHaveBeenCalledWith('status', 'active')
  })
})
