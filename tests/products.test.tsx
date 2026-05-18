import { fireEvent, render, screen } from '@testing-library/react'
import {
  createProduct,
  setProductStatus,
} from '@/features/products/actions'
import { ProductForm } from '@/features/products/product-form'
import { ProductStatusForm } from '@/features/products/product-status-form'
import { ProductTable } from '@/features/products/product-table'
import { listActiveProducts } from '@/features/products/queries'
import { productSchema } from '@/lib/validation'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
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

  it('rejects empty numeric fields instead of treating them as zero', () => {
    const result = productSchema.safeParse({
      sku: 'YOG-001',
      name: 'Masala Mix',
      flavor: 'Masala',
      pack_size: '50g',
      mrp: '',
      cost_price: 10,
      selling_price: 15,
      stock_quantity: 4,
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

describe('product status form', () => {
  it('surfaces status-toggle failures to the operator', async () => {
    const failedAction = vi.fn().mockResolvedValue({
      status: 'error',
      message: 'Unable to update status',
    })

    render(
      <ProductStatusForm
        action={failedAction}
        productId="product-1"
        currentStatus="active"
      />,
    )

    fireEvent.submit(screen.getByRole('button', { name: /deactivate/i }).closest('form')!)

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to update status')
  })
})

describe('product form', () => {
  it('keeps existing stock quantity read-only on edit', () => {
    render(<ProductForm product={masalaMix} />)

    expect(screen.getByLabelText(/stock quantity/i)).toHaveAttribute('readonly')
    expect(screen.getByText(/managed by inventory transactions/i)).toBeInTheDocument()
  })

  it('renders actionable action feedback', async () => {
    const failedAction = vi.fn().mockResolvedValue({
      status: 'error',
      message: 'SKU already exists',
    })

    render(<ProductForm action={failedAction} />)
    fireEvent.submit(screen.getByRole('button', { name: /create product/i }).closest('form')!)

    expect(await screen.findByRole('alert')).toHaveTextContent('SKU already exists')
  })

  it('links field errors to invalid controls', async () => {
    const failedAction = vi.fn().mockResolvedValue({
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: { sku: ['Required'] },
    })

    render(<ProductForm action={failedAction} />)
    fireEvent.submit(screen.getByRole('button', { name: /create product/i }).closest('form')!)

    const error = await screen.findByText('Required')
    expect(error.id).toMatch(/sku-error$/)
    expect(screen.getByLabelText(/sku/i)).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText(/sku/i)).toHaveAttribute('aria-describedby', error.id)
  })

  it('keeps described-by targets unique across multiple form instances', async () => {
    const failedAction = vi.fn().mockResolvedValue({
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: { sku: ['Required'] },
    })

    render(
      <>
        <ProductForm action={failedAction} />
        <ProductForm action={failedAction} />
      </>,
    )

    screen.getAllByRole('button', { name: /create product/i }).forEach((button) => {
      fireEvent.submit(button.closest('form')!)
    })

    const errors = await screen.findAllByText('Required')
    const describedByIds = errors.map((error) => error.id)
    const skuInputs = screen.getAllByLabelText(/sku/i)

    expect(errors).toHaveLength(2)
    expect(new Set(describedByIds).size).toBe(2)
    skuInputs.forEach((input) => expect(describedByIds).toContain(input.getAttribute('aria-describedby')))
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

describe('product actions', () => {
  beforeEach(() => {
    vi.mocked(createClient).mockReset()
  })

  it('creates products through the auditable opening-stock RPC', async () => {
    const rpc = vi.fn().mockResolvedValue({ error: null })
    vi.mocked(createClient).mockResolvedValue({ rpc } as never)

    await expect(createProduct(initialActionState, productFormData())).resolves.toEqual({
      status: 'success',
      message: 'Product created.',
    })

    expect(rpc).toHaveBeenCalledWith('create_product_with_opening_stock', {
      p_sku: 'YOG-001',
      p_name: 'Masala Mix',
      p_flavor: 'Masala',
      p_pack_size: '50g',
      p_mrp: 20,
      p_cost_price: 10,
      p_selling_price: 15,
      p_opening_stock: 4,
      p_low_stock_threshold: 10,
      p_status: 'active',
    })
  })

  it('returns validation errors instead of throwing from create actions', async () => {
    await expect(
      createProduct(
        initialActionState,
        productFormData({
          mrp: '',
        }),
      ),
    ).resolves.toMatchObject({
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: { mrp: expect.any(Array) },
    })
  })

  it('returns Supabase errors instead of throwing from create actions', async () => {
    const rpc = vi.fn().mockResolvedValue({ error: { message: 'SKU already exists' } })
    vi.mocked(createClient).mockResolvedValue({ rpc } as never)

    await expect(createProduct(initialActionState, productFormData())).resolves.toEqual({
      status: 'error',
      message: 'SKU already exists',
    })
  })

  it('rejects invalid status inputs before issuing updates', async () => {
    await expect(setProductStatus('product-1', 'archived' as never)).resolves.toEqual({
      status: 'error',
      message: 'Invalid product status.',
    })

    expect(createClient).not.toHaveBeenCalled()
  })
})

const initialActionState = { status: 'idle' as const }

function productFormData(overrides: Record<string, string> = {}) {
  const formData = new FormData()
  const values = {
    sku: 'YOG-001',
    name: 'Masala Mix',
    flavor: 'Masala',
    pack_size: '50g',
    mrp: '20',
    cost_price: '10',
    selling_price: '15',
    stock_quantity: '4',
    low_stock_threshold: '10',
    status: 'active',
    ...overrides,
  }

  Object.entries(values).forEach(([key, value]) => formData.set(key, value))
  return formData
}
