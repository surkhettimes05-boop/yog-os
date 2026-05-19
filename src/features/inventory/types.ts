export type InventoryProductOption = { id: string; sku: string; name: string }

export type Batch = {
  id: string
  batch_code: string
  product_id: string
  production_date: string
  expiry_date: string
  quantity_produced: number
  quantity_remaining: number
  production_cost: number
  created_at: string
  products: InventoryProductOption
}

export type InventoryMovement = {
  id: string
  product_id: string
  batch_id: string
  movement_type: 'production' | 'dispatch' | 'return' | 'damage' | 'adjustment'
  quantity: number
  source: string
  destination: string
  notes: string | null
  created_at: string
  products: InventoryProductOption
  batches: { batch_code: string }
}
