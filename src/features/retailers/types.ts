export type RetailerStatus = 'active' | 'inactive' | 'blocked'
export type ShopType = 'kirana' | 'wholesaler' | 'modern_trade' | 'canteen' | 'other'

export type Retailer = {
  id: string
  shop_name: string
  owner_name: string
  phone: string
  location: string
  shop_type: ShopType
  notes: string | null
  status: RetailerStatus
}
