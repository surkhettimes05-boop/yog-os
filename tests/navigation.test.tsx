import { render, screen } from '@testing-library/react'
import { AppShell } from '@/components/app-shell'
import {
  batchSchema,
  competitorReportSchema,
  fieldReportSchema,
  inventoryMovementSchema,
  operationsFeedSchema,
  productTestSchema,
} from '@/lib/validation'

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
    expect(screen.getByRole('link', { name: 'Operations Intelligence' })).toHaveAttribute(
      'href',
      '/operations-intelligence',
    )
    expect(screen.getByRole('link', { name: 'Product Validation' })).toHaveAttribute(
      'href',
      '/product-validation',
    )
    expect(screen.getByRole('link', { name: 'Operations Feed' })).toHaveAttribute(
      'href',
      '/operations-feed',
    )
    expect(screen.getByRole('link', { name: 'Inventory' })).toHaveAttribute('href', '/inventory')
    expect(screen.getByRole('link', { name: 'Competitor Reports' })).toHaveAttribute(
      'href',
      '/competitor-reports',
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

  it('accepts operations feed payloads and rejects unsupported categories', () => {
    expect(
      operationsFeedSchema.safeParse({
        category: 'retailer_feedback',
        title: 'Retailer asked for smaller carton',
        summary: 'Boudha kirana prefers 12-pack cartons for shelf space.',
        related_module: 'retailers',
        priority: 'high',
        tags: 'retailer, packaging, boudha',
        created_by: 'Founder',
      }).success,
    ).toBe(true)

    expect(
      operationsFeedSchema.safeParse({
        category: 'random_note',
        title: 'Bad category',
        summary: 'Should not pass.',
        related_module: 'dashboard',
        priority: 'medium',
        tags: '',
        created_by: 'Founder',
      }).success,
    ).toBe(false)
  })

  it('accepts operations intelligence workflow payloads', () => {
    expect(
      batchSchema.safeParse({
        batch_code: 'B-001',
        product_id: 'product-1',
        production_date: '2026-05-18',
        expiry_date: '2026-11-18',
        quantity_produced: 100,
        quantity_remaining: 100,
        production_cost: 2500,
      }).success,
    ).toBe(true)

    expect(
      inventoryMovementSchema.safeParse({
        product_id: 'product-1',
        batch_id: 'batch-1',
        movement_type: 'dispatch',
        quantity: 10,
        source: 'warehouse',
        destination: 'retailer',
        notes: '',
      }).success,
    ).toBe(true)

    expect(
      competitorReportSchema.safeParse({
        retailer_id: 'retailer-1',
        competitor_brand: 'Brand X',
        product_name: 'Masala Chips',
        price: 25,
        shelf_visibility: 'eye_level',
        retailer_feedback: 'Selling fast',
        notes: '',
      }).success,
    ).toBe(true)
  })
})

