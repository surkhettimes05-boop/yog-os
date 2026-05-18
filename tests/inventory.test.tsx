import { render, screen } from '@testing-library/react'
import { createBatch, createInventoryMovement } from '@/features/inventory/actions'
import { BatchForm } from '@/features/inventory/batch-form'
import { MovementForm } from '@/features/inventory/movement-form'
import { BatchTable } from '@/features/inventory/batch-table'
import { MovementTable } from '@/features/inventory/movement-table'
import { listBatches, listInventoryMovements } from '@/features/inventory/queries'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({ createClient: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

const product = {
  id: 'product-1',
  sku: 'YOG-001',
  name: 'Masala Mix',
}

const batch = {
  id: 'batch-1',
  batch_code: 'B-001',
  product_id: 'product-1',
  production_date: '2026-05-18',
  expiry_date: '2026-11-18',
  quantity_produced: 100,
  quantity_remaining: 80,
  production_cost: 2500,
  created_at: '2026-05-18T00:00:00Z',
  products: product,
}

const movement = {
  id: 'movement-1',
  product_id: 'product-1',
  batch_id: 'batch-1',
  movement_type: 'dispatch',
  quantity: 10,
  source: 'warehouse',
  destination: 'retailer',
  notes: '',
  created_at: '2026-05-18T00:00:00Z',
  products: product,
  batches: { batch_code: 'B-001' },
}

describe('inventory workflow', () => {
  beforeEach(() => vi.mocked(createClient).mockReset())

  it('creates batches from validated payloads', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null })
    vi.mocked(createClient).mockResolvedValue({ from: vi.fn().mockReturnValue({ insert }) } as never)

    await expect(createBatch({ status: 'idle' }, batchFormData())).resolves.toEqual({
      status: 'success',
      message: 'Batch created.',
    })
  })

  it('creates movement records from validated payloads', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null })
    vi.mocked(createClient).mockResolvedValue({ from: vi.fn().mockReturnValue({ insert }) } as never)

    await expect(createInventoryMovement({ status: 'idle' }, movementFormData())).resolves.toEqual({
      status: 'success',
      message: 'Inventory movement recorded.',
    })
  })

  it('renders workflow forms and recent activity', () => {
    render(
      <>
        <BatchForm products={[product]} />
        <MovementForm products={[product]} batches={[batch]} />
        <BatchTable batches={[batch]} />
        <MovementTable movements={[movement]} />
      </>,
    )

    expect(screen.getByRole('button', { name: /create batch/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /record movement/i })).toBeInTheDocument()
    expect(screen.getAllByText('B-001').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/dispatch/i).length).toBeGreaterThan(0)
  })

  it('reads batches and movements from the database', async () => {
    const batchOrder = vi.fn().mockResolvedValue({ data: [batch], error: null })
    const batchSelect = vi.fn().mockReturnValue({ order: batchOrder })
    const movementOrder = vi.fn().mockResolvedValue({ data: [movement], error: null })
    const movementSelect = vi.fn().mockReturnValue({ order: movementOrder })
    const from = vi
      .fn()
      .mockReturnValueOnce({ select: batchSelect })
      .mockReturnValueOnce({ select: movementSelect })
    vi.mocked(createClient).mockResolvedValue({ from } as never)

    await expect(listBatches()).resolves.toEqual([batch])
    await expect(listInventoryMovements()).resolves.toEqual([movement])
  })
})

function batchFormData() {
  const formData = new FormData()
  Object.entries({
    batch_code: 'B-001',
    product_id: 'product-1',
    production_date: '2026-05-18',
    expiry_date: '2026-11-18',
    quantity_produced: '100',
    quantity_remaining: '100',
    production_cost: '2500',
  }).forEach(([key, value]) => formData.set(key, value))
  return formData
}

function movementFormData() {
  const formData = new FormData()
  Object.entries({
    product_id: 'product-1',
    batch_id: 'batch-1',
    movement_type: 'dispatch',
    quantity: '10',
    source: 'warehouse',
    destination: 'retailer',
    notes: '',
  }).forEach(([key, value]) => formData.set(key, value))
  return formData
}
