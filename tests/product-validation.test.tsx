import { render, screen } from '@testing-library/react'
import { ConsumptionObservationTable } from '@/features/product-validation/consumption-observation-table'
import { FlavorComparison } from '@/features/product-validation/flavor-comparison'
import { FlavorVersionTable } from '@/features/product-validation/flavor-version-table'
import { PackagingTestTable } from '@/features/product-validation/packaging-test-table'
import { ReorderAnalysisTable } from '@/features/product-validation/reorder-analysis-table'
import { ProductValidationSummaryCards } from '@/features/product-validation/summary-cards'

const flavorVersions = [
  {
    id: 'flavor-1',
    product_id: 'product-1',
    product_name: 'Masala Crunch',
    version_name: 'Timur Lift',
    spice_level: 4,
    crunch_level: 5,
    salt_level: 3,
    timur_intensity: 4,
    notes: 'Brighter finish',
    created_at: '2026-05-18T08:00:00.000Z',
  },
]

describe('product validation workspace', () => {
  it('renders operational summary cards', () => {
    render(
      <ProductValidationSummaryCards
        summary={{
          best_performing_flavor: 'Timur Lift',
          fastest_reorder_product: 'Masala Crunch',
          packaging_issue_count: 3,
          strongest_repeat_retailer: 'Kalimati Mart',
        }}
      />,
    )

    expect(screen.getByText('Best performing flavor')).toBeInTheDocument()
    expect(screen.getByText('Fastest reorder flavor')).toBeInTheDocument()
    expect(screen.getByText('Packaging issue alerts')).toBeInTheDocument()
    expect(screen.getByText('Strongest repeat retailer')).toBeInTheDocument()
  })

  it('renders compact tables for all four validation workflows', () => {
    render(
      <>
        <FlavorVersionTable flavorVersions={flavorVersions} />
        <ConsumptionObservationTable
          observations={[
            {
              id: 'observation-1',
              tester_name: 'Asha',
              flavor_version_id: 'flavor-1',
              flavor_version_name: 'Timur Lift',
              product_name: 'Masala Crunch',
              finished_pack: true,
              shared_with_others: false,
              asked_to_buy_again: true,
              reaction_notes: 'Asked where to buy it.',
              created_at: '2026-05-18T09:00:00.000Z',
            },
          ]}
        />
        <PackagingTestTable
          tests={[
            {
              id: 'packaging-1',
              product_id: 'product-1',
              product_name: 'Masala Crunch',
              test_type: 'drop',
              damage_found: true,
              seal_quality: 2,
              moisture_issue: false,
              shelf_visibility_score: 3,
              notes: 'Corner crumpled.',
              created_at: '2026-05-18T10:00:00.000Z',
            },
          ]}
        />
        <ReorderAnalysisTable
          analyses={[
            {
              id: 'reorder-1',
              retailer_id: 'retailer-1',
              retailer_name: 'Kalimati Mart',
              product_id: 'product-1',
              product_name: 'Masala Crunch',
              days_to_reorder: 7,
              reorder_count: 4,
              payment_delay: 0,
              notes: 'Strong repeat pull.',
              created_at: '2026-05-18T11:00:00.000Z',
            },
          ]}
        />
      </>,
    )

    expect(screen.getAllByText('Masala Crunch').length).toBeGreaterThan(0)
    expect(screen.getByText('Asha')).toBeInTheDocument()
    expect(screen.getByText('drop')).toBeInTheDocument()
    expect(screen.getByText('Kalimati Mart')).toBeInTheDocument()
  })

  it('renders flavor comparison as an operator-readable table without charts', () => {
    render(
      <FlavorComparison
        flavors={[
          {
            flavor_version_id: 'flavor-1',
            product_name: 'Masala Crunch',
            version_name: 'Timur Lift',
            average_taste_score: 4.7,
            average_crunch_score: 4.5,
            product_id: 'product-1',
            product_sku: 'DEMO-YOG-001',
            repeat_intent_percentage: 80,
            finished_pack_percentage: 90,
            complaint_count: 1,
          },
          {
            flavor_version_id: 'flavor-2',
            product_id: 'product-1',
            product_name: 'Masala Crunch',
            product_sku: 'DEMO-YOG-001',
            version_name: 'Classic',
            average_taste_score: 4.1,
            average_crunch_score: 4.2,
            repeat_intent_percentage: 65,
            finished_pack_percentage: 70,
            complaint_count: 3,
          },
        ]}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Flavor comparison' })).toBeInTheDocument()
    expect(screen.getByText('Timur Lift')).toBeInTheDocument()
    expect(screen.getByText('Repeat intent')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
