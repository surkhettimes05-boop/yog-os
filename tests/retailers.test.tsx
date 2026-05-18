import { fireEvent, render, screen } from '@testing-library/react'
import { createRetailer, setRetailerStatus } from '@/features/retailers/actions'
import { RetailerForm } from '@/features/retailers/retailer-form'
import { RetailerStatusForm } from '@/features/retailers/retailer-status-form'
import { RetailerTable } from '@/features/retailers/retailer-table'
import { listOrderableRetailers } from '@/features/retailers/queries'
import { retailerSchema } from '@/lib/validation'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

const shresthaKirana = {
  id: 'retailer-1',
  shop_name: 'Shrestha Kirana',
  owner_name: 'Ram Shrestha',
  phone: '9800000000',
  location: 'Baneshwor Chowk',
  shop_type: 'kirana' as const,
  notes: 'Pays weekly',
  status: 'active' as const,
}

describe('retailer schema', () => {
  it('accepts a trimmed active kirana retailer', () => {
    expect(
      retailerSchema.parse({
        shop_name: ' Shrestha Kirana ',
        owner_name: ' Ram Shrestha ',
        phone: ' 9800000000 ',
        location: ' Baneshwor Chowk ',
        shop_type: 'kirana',
        notes: ' Pays weekly ',
        status: 'active',
      }),
    ).toEqual({
      shop_name: 'Shrestha Kirana',
      owner_name: 'Ram Shrestha',
      phone: '9800000000',
      location: 'Baneshwor Chowk',
      shop_type: 'kirana',
      notes: 'Pays weekly',
      status: 'active',
    })
  })

  it('rejects unsupported statuses and shop types', () => {
    expect(retailerSchema.safeParse({ ...retailerInput(), status: 'deleted' }).success).toBe(false)
    expect(retailerSchema.safeParse({ ...retailerInput(), shop_type: 'pharmacy' }).success).toBe(false)
  })
})

describe('retailer table', () => {
  it('keeps blocked retailers visible instead of deleting history', () => {
    render(<RetailerTable retailers={[{ ...shresthaKirana, status: 'blocked' }]} />)

    expect(screen.getByText('Shrestha Kirana')).toBeInTheDocument()
    expect(screen.getAllByText(/^blocked$/i)[0]).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /activate/i })).toBeInTheDocument()
  })
})

describe('retailer status form', () => {
  it('surfaces status-toggle failures to the operator', async () => {
    const failedAction = vi.fn().mockResolvedValue({
      status: 'error',
      message: 'Unable to update status',
    })

    render(
      <RetailerStatusForm
        action={failedAction}
        retailerId="retailer-1"
        currentStatus="active"
      />,
    )

    fireEvent.submit(screen.getByRole('button', { name: /deactivate/i }).closest('form')!)

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to update status')
  })
})

describe('retailer form', () => {
  it('renders field-level validation feedback', async () => {
    const failedAction = vi.fn().mockResolvedValue({
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: { shop_name: ['Required'] },
    })

    render(<RetailerForm action={failedAction} />)
    fireEvent.submit(screen.getByRole('button', { name: /create retailer/i }).closest('form')!)

    expect(await screen.findByRole('alert')).toHaveTextContent('Please correct the highlighted fields.')
    expect(screen.getByText('Required')).toBeInTheDocument()
    expect(screen.getByLabelText(/shop name/i)).toHaveAttribute('aria-invalid', 'true')
    const error = screen.getByText('Required')
    expect(error.id).toMatch(/shop_name-error$/)
    expect(screen.getByLabelText(/shop name/i)).toHaveAttribute('aria-describedby', error.id)
  })

  it('keeps described-by targets unique across multiple form instances', async () => {
    const failedAction = vi.fn().mockResolvedValue({
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: { shop_name: ['Required'] },
    })

    render(
      <>
        <RetailerForm action={failedAction} />
        <RetailerForm action={failedAction} />
      </>,
    )

    screen.getAllByRole('button', { name: /create retailer/i }).forEach((button) => {
      fireEvent.submit(button.closest('form')!)
    })

    const errors = await screen.findAllByText('Required')
    const describedByIds = errors.map((error) => error.id)
    const shopNameInputs = screen.getAllByLabelText(/shop name/i)

    expect(errors).toHaveLength(2)
    expect(new Set(describedByIds).size).toBe(2)
    shopNameInputs.forEach((input) => expect(describedByIds).toContain(input.getAttribute('aria-describedby')))
  })
})

describe('retailer queries', () => {
  it('excludes blocked retailers from future order selection', async () => {
    const secondOrder = vi.fn().mockResolvedValue({ data: [shresthaKirana], error: null })
    const order = vi.fn().mockReturnValue({ order: secondOrder })
    const neq = vi.fn().mockReturnValue({ order })
    const select = vi.fn().mockReturnValue({ neq })
    vi.mocked(createClient).mockResolvedValue({
      from: vi.fn().mockReturnValue({ select }),
    } as never)

    await expect(listOrderableRetailers()).resolves.toEqual([shresthaKirana])
    expect(neq).toHaveBeenCalledWith('status', 'blocked')
  })
})

describe('retailer actions', () => {
  beforeEach(() => {
    vi.mocked(createClient).mockReset()
  })

  it('creates retailers from validated payloads', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null })
    vi.mocked(createClient).mockResolvedValue({
      from: vi.fn().mockReturnValue({ insert }),
    } as never)

    await expect(createRetailer(initialActionState, retailerFormData())).resolves.toEqual({
      status: 'success',
      message: 'Retailer created.',
    })

    expect(insert).toHaveBeenCalledWith(retailerInput())
  })

  it('returns validation errors instead of throwing from create actions', async () => {
    await expect(
      createRetailer(initialActionState, retailerFormData({ shop_name: '' })),
    ).resolves.toMatchObject({
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: { shop_name: expect.any(Array) },
    })
  })

  it('rejects invalid status inputs before issuing updates', async () => {
    await expect(setRetailerStatus('retailer-1', 'deleted')).resolves.toEqual({
      status: 'error',
      message: 'Invalid retailer status.',
    })

    expect(createClient).not.toHaveBeenCalled()
  })
})

const initialActionState = { status: 'idle' as const }

function retailerInput() {
  return {
    shop_name: 'Shrestha Kirana',
    owner_name: 'Ram Shrestha',
    phone: '9800000000',
    location: 'Baneshwor Chowk',
    shop_type: 'kirana' as const,
    notes: 'Pays weekly',
    status: 'active' as const,
  }
}

function retailerFormData(overrides: Record<string, string> = {}) {
  const formData = new FormData()
  const values = { ...retailerInput(), ...overrides }

  Object.entries(values).forEach(([key, value]) => formData.set(key, value))
  return formData
}
