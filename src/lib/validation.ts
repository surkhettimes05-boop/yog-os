import { z } from 'zod'

const requiredText = z.string().trim().min(1)
const rejectBlankNumericInput = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value
const money = z.preprocess(rejectBlankNumericInput, z.coerce.number().min(0))
const quantity = z.preprocess(rejectBlankNumericInput, z.coerce.number().int().min(0))

export const productSchema = z.object({
  sku: requiredText,
  name: requiredText,
  flavor: requiredText,
  pack_size: requiredText,
  mrp: money,
  cost_price: money,
  selling_price: money,
  stock_quantity: quantity,
  low_stock_threshold: quantity,
  status: z.enum(['active', 'inactive']),
})

export const productUpdateSchema = productSchema.omit({ stock_quantity: true })

export const retailerSchema = z.object({
  shop_name: requiredText,
  owner_name: requiredText,
  phone: requiredText,
  location: requiredText,
  shop_type: z.enum(['kirana', 'wholesaler', 'modern_trade', 'canteen', 'other']),
  notes: z.string().trim(),
  status: z.enum(['active', 'inactive', 'blocked']),
})

export const orderItemSchema = z.object({
  product_id: requiredText,
  quantity: z.preprocess(rejectBlankNumericInput, z.coerce.number().int().positive()),
  unit_price: money,
})

export const orderSchema = z.object({
  retailer_id: requiredText,
  payment_status: z.enum(['unpaid', 'partial', 'paid']).default('unpaid'),
  delivery_status: z.enum(['pending', 'confirmed', 'delivered']).default('pending'),
  items: z.array(orderItemSchema).min(1),
})

export type ProductInput = z.infer<typeof productSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
export type RetailerInput = z.infer<typeof retailerSchema>
export type OrderInput = z.infer<typeof orderSchema>
