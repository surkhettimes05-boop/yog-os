import { createElement } from 'react'
import { render, screen } from '@testing-library/react'
import { createOrder, cancelOrder } from '@/features/orders/actions'
import { OrderDetail } from '@/features/orders/order-detail'
import { OrderForm } from '@/features/orders/order-form'
import { buildOrderPayload } from '@/features/orders/types'
import { createClient } from '@/lib/supabase/server'
import { orderSchema } from '@/lib/validation'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

const activeProduct = {
  id: 'product-1',
  sku: 'YOG-001',
  name: 'Masala Mix',
  flavor: 'Masala',
  pack_size: '50g',
  mrp: 20,
  cost_price: 10,
  selling_price: 15,
  stock_quantity: 8,
  low_stock_threshold: 2,
  status: 'active' as const,
}

const activeRetailer = {
  id: 'retailer-1',
  shop_name: 'Shrestha Kirana',
  owner_name: 'Ram Shrestha',
  phone: '9800000000',
  location: 'Baneshwor Chowk',
  shop_type: 'kirana' as const,
  notes: 'Pays weekly',
  status: 'active' as const,
}

describe('order payload', () => {
  it('calculates immutable line totals and total amount', () => {
    expect(
      buildOrderPayload('retailer-1', [
        { product_id: 'p1', quantity: 2, unit_price: 15 },
        { product_id: 'p2', quantity: 1, unit_price: 20 },
      ]),
    ).toEqual({
      retailer_id: 'retailer-1',
      items: [
        { product_id: 'p1', quantity: 2, unit_price: 15, line_total: 30 },
        { product_id: 'p2', quantity: 1, unit_price: 20, line_total: 20 },
      ],
      total_amount: 50,
    })
  })

  it('rejects orders without at least one positive-quantity item', () => {
    expect(orderSchema.safeParse({ retailer_id: 'retailer-1', items: [] }).success).toBe(false)
    expect(
      orderSchema.safeParse({
        retailer_id: 'retailer-1',
        items: [{ product_id: 'product-1', quantity: 0, unit_price: 15 }],
      }).success,
    ).toBe(false)
  })
})

describe('order actions', () => {
  beforeEach(() => {
    vi.mocked(createClient).mockReset()
  })

  it('creates orders through the transactional RPC', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: 'order-1', error: null })
    vi.mocked(createClient).mockResolvedValue({ rpc } as never)

    await expect(createOrder(initialActionState, orderFormData())).resolves.toEqual({
      status: 'success',
      message: 'Order created.',
    })

    expect(rpc).toHaveBeenCalledWith('create_order_with_items', {
      p_retailer_id: 'retailer-1',
      p_items: [
        {
          product_id: 'product-1',
          quantity: 2,
          unit_price: 15,
          line_total: 30,
        },
      ],
      p_payment_status: 'unpaid',
      p_delivery_status: 'pending',
    })
  })

  it('returns RPC errors such as insufficient stock to the operator', async () => {
    const rpc = vi.fn().mockResolvedValue({ error: { message: 'insufficient stock for product' } })
    vi.mocked(createClient).mockResolvedValue({ rpc } as never)

    await expect(createOrder(initialActionState, orderFormData())).resolves.toEqual({
      status: 'error',
      message: 'insufficient stock for product',
    })
  })

  it('cancels orders through the idempotent RPC', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null })
    vi.mocked(createClient).mockResolvedValue({ rpc } as never)

    await expect(cancelOrder('order-1')).resolves.toEqual({
      status: 'success',
      message: 'Order was already cancelled.',
    })

    expect(rpc).toHaveBeenCalledWith('cancel_order', { p_order_id: 'order-1' })
  })
})

describe('orders UI', () => {
  it('supports multiple items in the composer and only active/orderable choices', () => {
    render(createElement(OrderForm, { products: [activeProduct], retailers: [activeRetailer] }))

    expect(screen.getByRole('button', { name: /add item/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /masala mix/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /shrestha kirana/i })).toBeInTheDocument()
  })

  it('keeps detail views immutable with no edit or delete affordances', () => {
    render(
      createElement(OrderDetail, {
        order: {
          id: 'order-1',
          order_date: '2026-05-18',
          payment_status: 'partial',
          delivery_status: 'confirmed',
          total_amount: 30,
          retailer: activeRetailer,
          items: [
            {
              id: 'item-1',
              product_id: activeProduct.id,
              quantity: 2,
              unit_price: 15,
              line_total: 30,
              product: activeProduct,
            },
          ],
        },
      }),
    )

    expect(screen.getByText(/immutable after creation/i)).toBeInTheDocument()
    expect(screen.queryByText(/edit order/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/delete order/i)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel order/i })).toBeInTheDocument()
  })
})

const initialActionState = { status: 'idle' as const }

function orderFormData() {
  const formData = new FormData()
  formData.set('retailer_id', 'retailer-1')
  formData.set('payment_status', 'unpaid')
  formData.set('delivery_status', 'pending')
  formData.set('items', JSON.stringify([{ product_id: 'product-1', quantity: 2, unit_price: 15 }]))
  return formData
}
