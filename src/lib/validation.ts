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

export type ProductInput = z.infer<typeof productSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
