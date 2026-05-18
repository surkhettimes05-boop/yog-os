import { render, screen } from '@testing-library/react'
import { AiInsightTable } from '@/features/ai-insights/ai-insight-table'

describe('ai insights', () => {
  it('renders insights and archive controls', () => {
    render(<AiInsightTable insights={[{ id:'1', insight_type:'market', title:'Pack insight', summary:'Summary', recommendation:'Test smaller pack', priority:'high', source_module:'manual', archived_at:null }]} />)
    expect(screen.getByText('Pack insight')).toBeInTheDocument()
    expect(screen.getByText('Archive')).toBeInTheDocument()
  })
})
