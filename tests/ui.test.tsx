import { render, screen } from '@testing-library/react'
import { Badge, StatusBadge, StockBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

describe('shared ui primitives', () => {
  it('renders compact controls with shared visual treatment', () => {
    render(
      <>
        <Button>Save</Button>
        <Card>Summary</Card>
        <Input aria-label="SKU" />
        <Select aria-label="Status">
          <option>Active</option>
        </Select>
        <Textarea aria-label="Notes" />
        <Badge>Ready</Badge>
      </>,
    )

    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass('rounded-xl')
    expect(screen.getByText('Summary')).toHaveClass('rounded-2xl')
    expect(screen.getByLabelText('SKU')).toHaveClass('border-stone-300')
    expect(screen.getByLabelText('SKU')).toHaveClass('focus-visible:ring-2')
    expect(screen.getByLabelText('Status')).toHaveClass('border-stone-300')
    expect(screen.getByLabelText('Status')).toHaveClass('focus-visible:ring-2')
    expect(screen.getByLabelText('Notes')).toHaveClass('border-stone-300')
    expect(screen.getByText('Ready')).toHaveClass('rounded-full')
  })

  it('preserves semantic wrappers when callers choose a card element', () => {
    render(<Card as="article">Revenue</Card>)

    expect(screen.getByText('Revenue').tagName).toBe('ARTICLE')
  })
})

describe('stock badge', () => {
  it('renders low stock state', () => {
    render(<StockBadge stock={4} threshold={10} />)

    expect(screen.getByText(/low stock/i)).toBeInTheDocument()
  })

  it('renders critical stock state before low stock when inventory is depleted', () => {
    render(<StockBadge stock={0} threshold={10} />)

    expect(screen.getByText(/critical/i)).toBeInTheDocument()
    expect(screen.queryByText(/low stock/i)).not.toBeInTheDocument()
  })

  it('renders no chip when stock is healthy', () => {
    render(<StockBadge stock={11} threshold={10} />)

    expect(screen.queryByText(/stock/i)).not.toBeInTheDocument()
  })
})

describe('status badge', () => {
  it('renders readable labels for operational statuses', () => {
    render(
      <>
        <StatusBadge status="active" />
        <StatusBadge status="blocked" />
        <StatusBadge status="cancelled" />
      </>,
    )

    expect(screen.getByText('Active')).toBeInTheDocument()
    expect(screen.getByText('Blocked')).toBeInTheDocument()
    expect(screen.getByText('Cancelled')).toBeInTheDocument()
  })
})
