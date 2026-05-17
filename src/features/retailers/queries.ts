import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { Retailer } from './types'

const retailerColumns = 'id, shop_name, owner_name, phone, location, shop_type, notes, status'

export async function listRetailers(): Promise<Retailer[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('retailers')
    .select(retailerColumns)
    .order('shop_name')
    .order('owner_name')

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Retailer[]
}

export async function listOrderableRetailers(): Promise<Retailer[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('retailers')
    .select(retailerColumns)
    .neq('status', 'blocked')
    .order('shop_name')
    .order('owner_name')

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Retailer[]
}
