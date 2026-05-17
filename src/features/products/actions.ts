'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { productSchema, productUpdateSchema } from '@/lib/validation'
import { z } from 'zod'

const productStatusSchema = z.enum(['active', 'inactive'])

export type ProductActionState =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | {
      status: 'error'
      message: string
      fieldErrors?: Partial<Record<keyof z.infer<typeof productSchema>, string[]>>
    }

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

function validationError(
  errors: z.ZodError<z.infer<typeof productSchema>>,
): ProductActionState {
  return {
    status: 'error',
    message: 'Please correct the highlighted fields.',
    fieldErrors: errors.flatten().fieldErrors,
  }
}

export async function createProduct(
  _previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const parsed = productSchema.safeParse(productPayload(formData))

  if (!parsed.success) {
    return validationError(parsed.error)
  }

  const input = parsed.data
  const supabase = await createClient()
  const { error } = await supabase.rpc('create_product_with_opening_stock', {
    p_sku: input.sku,
    p_name: input.name,
    p_flavor: input.flavor,
    p_pack_size: input.pack_size,
    p_mrp: input.mrp,
    p_cost_price: input.cost_price,
    p_selling_price: input.selling_price,
    p_opening_stock: input.stock_quantity,
    p_low_stock_threshold: input.low_stock_threshold,
    p_status: input.status,
  })

  if (error) {
    return { status: 'error', message: error.message }
  }

  revalidatePath('/products')
  return { status: 'success', message: 'Product created.' }
}

export async function updateProduct(
  id: string,
  _previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const parsed = productUpdateSchema.safeParse(productPayload(formData))

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Please correct the highlighted fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const input = parsed.data
  const supabase = await createClient()
  const { error } = await supabase.from('products').update(input).eq('id', id)

  if (error) {
    return { status: 'error', message: error.message }
  }

  revalidatePath('/products')
  return { status: 'success', message: 'Product updated.' }
}

export async function setProductStatus(id: string, status: unknown): Promise<ProductActionState> {
  const parsedStatus = productStatusSchema.safeParse(status)

  if (!parsedStatus.success) {
    return { status: 'error', message: 'Invalid product status.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('products').update({ status: parsedStatus.data }).eq('id', id)

  if (error) {
    return { status: 'error', message: error.message }
  }

  revalidatePath('/products')
  return {
    status: 'success',
    message: parsedStatus.data === 'active' ? 'Product activated.' : 'Product deactivated.',
  }
}

export async function submitProductStatus(id: string, status: unknown): Promise<void> {
  await setProductStatus(id, status)
}
