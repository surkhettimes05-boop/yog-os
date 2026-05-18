import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { Batch, InventoryMovement, InventoryProductOption } from './types'

export async function listInventoryProducts(): Promise<InventoryProductOption[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('products').select('id, sku, name').order('name')
  if (error) throw new Error(error.message)
  return (data ?? []) as InventoryProductOption[]
}

export async function listBatches(): Promise<Batch[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('batches')
    .select('id, batch_code, product_id, production_date, expiry_date, quantity_produced, quantity_remaining, production_cost, created_at, products(id, sku, name)')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as unknown as Batch[]
}

export async function listInventoryMovements(): Promise<InventoryMovement[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('inventory_movements')
    .select('id, product_id, batch_id, movement_type, quantity, source, destination, notes, created_at, products(id, sku, name), batches(batch_code)')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as unknown as InventoryMovement[]
}
