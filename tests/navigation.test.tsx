import { render, screen } from '@testing-library/react'
import { AppShell } from '@/components/app-shell'
import { fieldReportSchema, productTestSchema } from '@/lib/validation'

describe('phase 2 navigation and validation', () => {
  it('renders product tests and field reports navigation links', () => {
    render(
      <AppShell>
        <div>Content</div>
      </AppShell>,
    )

    expect(screen.getByRole('link', { name: 'Product Tests' })).toHaveAttribute(
      'href',
      '/product-tests',
    )
    expect(screen.getByRole('link', { name: 'Field Reports' })).toHaveAttribute(
      'href',
      '/field-reports',
    )
  })

  it('rejects out-of-range product test scores', () => {
    const result = productTestSchema.safeParse({
      tester_name: 'Asha',
      age_group: '18-24',
      product_id: 'product-1',
      version_name: 'v2',
      taste_score: 6,
      crunch_score: 4,
      spice_score: 3,
      would_buy_again: true,
      comments: '',
    })

    expect(result.success).toBe(false)
  })

  it('accepts a valid field report payload', () => {
    const result = fieldReportSchema.safeParse({
      retailer_id: 'retailer-1',
      visit_date: '2026-05-18',
      competitor_products_seen: 'Chips',
      retailer_feedback: 'Strong interest',
      shelf_placement: 'Eye level',
      next_follow_up_date: '2026-05-25',
      notes: '',
    })

    expect(result.success).toBe(true)
  })
})
