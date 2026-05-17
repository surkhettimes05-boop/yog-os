'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { productSchema, productUpdateSchema } from '@/lib/validation'
import type { ProductStatus } from './types'

function formValue(formData: FormData, key: string) {
  return formData.get(key) ?? ''
}

function productPayload(formData: FormData) {
  return {
    sku: formValue(formData, 'sku'),
    name: formValue(formData, 'name'),
    flavor: formValue(formData, 'flavor'),
    pack_size: formValue(formData, 'pack_size'),
    mrp: formValue(formData, 'mrp'),
    cost_price: formValue(formData, 'cost_price'),
    selling_price: formValue(formData, 'selling_price'),
    stock_quantity: formValue(formData, 'stock_quantity'),
    low_stock_threshold: formValue(formData, 'low_stock_threshold'),
    status: formValue(formData, 'status'),
  }
}

export async function createProduct(formData: FormData) {
  const input = productSchema.parse(productPayload(formData))
  const supabase = await createClient()
  const { error } = await supabase.from('products').insert(input)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/products')
}

export async function updateProduct(id: string, formData: FormData) {
  const input = productUpdateSchema.parse(productPayload(formData))
  const supabase = await createClient()
  const { error } = await supabase.from('products').update(input).eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/products')
}

export async function setProductStatus(id: string, status: ProductStatus) {
  const supabase = await createClient()
  const { error } = await supabase.from('products').update({ status }).eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/products')
}
