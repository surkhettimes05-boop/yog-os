import { render, screen } from '@testing-library/react'
import { ProductTestSummaryCards } from '@/features/product-tests/summary-cards'
import { ProductTestTable } from '@/features/product-tests/product-test-table'

const testRow = {
  id: 'test-1',
  tester_name: 'Asha',
  age_group: '18-24',
  product_id: 'product-1',
  product_name: 'Masala Mix',
  version_name: 'v2',
  taste_score: 5,
  crunch_score: 4,
  spice_score: 3,
  would_buy_again: true,
  comments: 'Good',
  archived_at: null,
}

describe('product testing lab', () => {
  it('renders lab summary cards', () => {
    render(
      <ProductTestSummaryCards
        summary={{ averageTasteScore: 4.5, averageCrunchScore: 4, wouldBuyAgainPercent: 80 }}
        latestInsight="Eye-level placement is working."
      />,
    )

    expect(screen.getByText('Average taste score')).toBeInTheDocument()
    expect(screen.getByText('Latest Field Insight')).toBeInTheDocument()
  })

  it('renders product test rows with an archive action', () => {
    render(<ProductTestTable tests={[testRow]} />)
    expect(screen.getByText('Masala Mix')).toBeInTheDocument()
    expect(screen.getByText('Archive')).toBeInTheDocument()
  })
})
