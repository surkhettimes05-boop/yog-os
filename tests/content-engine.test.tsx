import { render, screen } from '@testing-library/react'
import { ContentIdeaTable } from '@/features/content-engine/content-idea-table'

describe('content engine', () => {
  it('renders content ideas and archive controls', () => {
    render(<ContentIdeaTable ideas={[{ id:'1', title:'Festival reel', platform:'Instagram', content_type:'Reel', hook:'Hook', caption:'Caption', status:'idea', scheduled_date:null, notes:'', archived_at:null }]} />)
    expect(screen.getByText('Festival reel')).toBeInTheDocument()
    expect(screen.getByText('Archive')).toBeInTheDocument()
  })
})
