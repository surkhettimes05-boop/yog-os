import { render, screen } from '@testing-library/react'
import RootPage from '@/app/page'

describe('root page', () => {
  it('redirect placeholder renders nothing visible', () => {
    render(<RootPage />)
    expect(screen.queryByText(/yog os/i)).not.toBeInTheDocument()
  })
})
