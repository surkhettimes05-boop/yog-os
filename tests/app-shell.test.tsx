import { render } from '@testing-library/react'
import { redirect } from 'next/navigation'
import RootPage from '@/app/page'

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}))

describe('root page', () => {
  it('redirects to the dashboard', () => {
    render(<RootPage />)
    expect(redirect).toHaveBeenCalledWith('/dashboard')
  })
})
