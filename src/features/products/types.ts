export type ProductStatus = 'active' | 'inactive'

export type Product = {
  id: string
  sku: string
  name: string
  flavor: string
  pack_size: string
  mrp: number
  cost_price: number
  selling_price: number
  stock_quantity: number
  low_stock_threshold: number
  status: ProductStatus
}
