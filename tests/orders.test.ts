import { createElement } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { createOrder, cancelOrder } from '@/features/orders/actions'
import { OrderDetail } from '@/features/orders/order-detail'
import { OrderForm } from '@/features/orders/order-form'
import { buildOrderPayload } from '@/features/orders/types'
import { createClient } from '@/lib/supabase/server'
import { listOrders } from '@/features/orders/queries'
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

const secondActiveProduct = {
  ...activeProduct,
  id: 'product-2',
  sku: 'YOG-002',
  name: 'Tomato Mix',
  selling_price: 18,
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

  it('maps common RPC errors into user-facing messages', async () => {
    const rpc = vi.fn().mockResolvedValue({ error: { message: 'insufficient stock for product' } })
    vi.mocked(createClient).mockResolvedValue({ rpc } as never)

    await expect(createOrder(initialActionState, orderFormData())).resolves.toEqual({
      status: 'error',
      message: 'One or more products do not have enough stock for this order.',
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

  it('maps cancellation RPC failures into user-facing messages', async () => {
    const rpc = vi.fn().mockResolvedValue({ error: { message: 'order abc does not exist' } })
    vi.mocked(createClient).mockResolvedValue({ rpc } as never)

    await expect(cancelOrder('missing-order')).resolves.toEqual({
      status: 'error',
      message: 'This order could not be found.',
    })
  })
})

describe('order queries', () => {
  it('applies useful filters when provided', async () => {
    const secondOrder = vi.fn().mockResolvedValue({ data: [], error: null })
    const firstOrder = vi.fn().mockReturnValue({ order: secondOrder })
    const lte = vi.fn().mockReturnValue({ order: firstOrder })
    const gte = vi.fn().mockReturnValue({ lte })
    const eq = vi.fn().mockReturnValue({ gte })
    const contains = vi.fn().mockReturnValue({ eq })
    const select = vi.fn().mockReturnValue({ contains })
    vi.mocked(createClient).mockResolvedValue({ from: vi.fn().mockReturnValue({ select }) } as never)

    await listOrders({
      city: 'Kathmandu',
      retailerType: 'kirana',
      dateFrom: '2026-05-01',
      dateTo: '2026-05-31',
    })

    expect(contains).toHaveBeenCalledWith('retailer', { location: 'Kathmandu' })
    expect(eq).toHaveBeenCalledWith('retailer.shop_type', 'kirana')
    expect(gte).toHaveBeenCalledWith('order_date', '2026-05-01')
    expect(lte).toHaveBeenCalledWith('order_date', '2026-05-31')
  })
})

describe('orders UI', () => {
  it('supports multiple items in the composer and only active/orderable choices', () => {
    render(createElement(OrderForm, { products: [activeProduct], retailers: [activeRetailer] }))

    expect(screen.getByRole('button', { name: /add item/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /masala mix/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /shrestha kirana/i })).toBeInTheDocument()
  })

  it('renders field-level validation feedback from failed submissions', async () => {
    const failedAction = vi.fn().mockResolvedValue({
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: {
        retailer_id: ['Required'],
        payment_status: ['Choose a payment status.'],
        delivery_status: ['Choose a delivery status.'],
        items: ['Add at least one item.'],
      },
    })

    render(
      createElement(OrderForm, {
        products: [activeProduct],
        retailers: [activeRetailer],
        action: failedAction,
      }),
    )

    fireEvent.submit(screen.getByRole('button', { name: /create order/i }).closest('form')!)

    expect(await screen.findByText('Required')).toBeInTheDocument()
    expect(screen.getByLabelText(/retailer/i)).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText(/retailer/i)).toHaveAttribute('aria-describedby', 'retailer_id-error')
    expect(screen.getByText('Choose a payment status.')).toBeInTheDocument()
    expect(screen.getByText('Choose a delivery status.')).toBeInTheDocument()
    expect(screen.getByText('Add at least one item.')).toBeInTheDocument()
  })

  it('lets operators remove accidental extra rows while keeping one row present', () => {
    render(
      createElement(OrderForm, {
        products: [activeProduct, secondActiveProduct],
        retailers: [activeRetailer],
      }),
    )

    fireEvent.click(screen.getByRole('button', { name: /add item/i }))
    expect(screen.getAllByLabelText(/product/i)).toHaveLength(2)

    fireEvent.click(screen.getByRole('button', { name: /remove item 2/i }))
    expect(screen.getAllByLabelText(/product/i)).toHaveLength(1)
    expect(screen.queryByRole('button', { name: /remove item 1/i })).not.toBeInTheDocument()
  })

  it('disables products already selected in sibling rows', () => {
    render(
      createElement(OrderForm, {
        products: [activeProduct, secondActiveProduct],
        retailers: [activeRetailer],
      }),
    )

    fireEvent.click(screen.getByRole('button', { name: /add item/i }))

    const secondProductSelect = screen.getAllByLabelText(/product/i)[1]
    expect(
      Array.from(secondProductSelect.querySelectorAll('option')).find(
        (option) => option.textContent === 'Masala Mix',
      ),
    ).toBeDisabled()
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

  it('visually distinguishes cancelled orders from active orders', () => {
    render(
      createElement(OrderDetail, {
        order: {
          id: 'order-2',
          order_date: '2026-05-18',
          payment_status: 'paid',
          delivery_status: 'cancelled',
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

    expect(screen.getByText(/^cancelled$/i)).toHaveClass('bg-stone-200')
    expect(screen.getByText('Shrestha Kirana').closest('div')?.parentElement?.parentElement).toHaveClass(
      'bg-stone-100',
      'opacity-75',
    )
    expect(screen.queryByRole('button', { name: /cancel order/i })).not.toBeInTheDocument()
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
