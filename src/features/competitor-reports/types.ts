export type CompetitorRetailerOption = { id: string; shop_name: string }
export type CompetitorReport = {
  id: string
  retailer_id: string
  competitor_brand: string
  product_name: string
  price: number
  shelf_visibility: 'eye_level' | 'mid_shelf' | 'low_shelf' | 'not_visible'
  retailer_feedback: string | null
  notes: string | null
  created_at: string
  retailers: CompetitorRetailerOption
}
