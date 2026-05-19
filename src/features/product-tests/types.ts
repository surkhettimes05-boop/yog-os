export type ProductTest = {
  id: string
  tester_name: string
  age_group: string
  product_id: string
  product_name: string
  version_name: string
  taste_score: number
  crunch_score: number
  spice_score: number
  would_buy_again: boolean
  comments: string | null
  archived_at: string | null
}

export type ProductTestSummary = {
  averageTasteScore: number
  averageCrunchScore: number
  wouldBuyAgainPercent: number
}
