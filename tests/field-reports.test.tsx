import { render, screen } from '@testing-library/react'
import { FieldReportTable } from '@/features/field-reports/field-report-table'

describe('field reports', () => {
  it('renders linked retailer rows with archive actions', () => {
    render(
      <FieldReportTable
        reports={[
          {
            id: 'report-1',
            retailer_id: 'retailer-1',
            retailer_name: 'Shrestha Kirana',
            visit_date: '2026-05-18',
            competitor_products_seen: 'Chips',
            retailer_feedback: 'Strong',
            shelf_placement: 'Eye level',
            next_follow_up_date: '2026-05-25',
            notes: '',
            archived_at: null,
          },
        ]}
      />,
    )

    expect(screen.getByText('Shrestha Kirana')).toBeInTheDocument()
    expect(screen.getByText('Archive')).toBeInTheDocument()
  })
})
