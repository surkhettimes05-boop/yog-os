import { getProductTestSummary } from '@/features/product-tests/queries'

const select = vi.fn(() => ({
  single: vi.fn(async () => ({
    data: {
      average_taste_score: 4.5,
      average_crunch_score: 4,
      would_buy_again_percentage: 80,
    },
    error: null,
  })),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    from: vi.fn(() => ({ select })),
  })),
}))

describe('product test queries', () => {
  it('reads the would-buy-again percentage from the product test summary view', async () => {
    await expect(getProductTestSummary()).resolves.toEqual({
      averageTasteScore: 4.5,
      averageCrunchScore: 4,
      wouldBuyAgainPercent: 80,
    })

    expect(select).toHaveBeenCalledWith(
      'average_taste_score, average_crunch_score, would_buy_again_percentage',
    )
  })
})
