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

const score = z.preprocess(
  rejectBlankNumericInput,
  z.coerce.number().int().min(1).max(5),
)

export const productTestSchema = z.object({
  tester_name: requiredText,
  age_group: requiredText,
  product_id: requiredText,
  version_name: requiredText,
  taste_score: score,
  crunch_score: score,
  spice_score: score,
  would_buy_again: z.coerce.boolean(),
  comments: z.string().trim(),
})

export const fieldReportSchema = z.object({
  retailer_id: requiredText,
  visit_date: requiredText,
  competitor_products_seen: z.string().trim(),
  retailer_feedback: z.string().trim(),
  shelf_placement: z.string().trim(),
  next_follow_up_date: z.string().trim(),
  notes: z.string().trim(),
})

export const batchSchema = z.object({
  batch_code: requiredText,
  product_id: requiredText,
  production_date: requiredText,
  expiry_date: requiredText,
  quantity_produced: quantity,
  quantity_remaining: quantity,
  production_cost: money,
})

export const inventoryMovementSchema = z.object({
  product_id: requiredText,
  batch_id: requiredText,
  movement_type: z.enum(['production', 'dispatch', 'return', 'damage', 'adjustment']),
  quantity: z.preprocess(rejectBlankNumericInput, z.coerce.number().int().positive()),
  source: requiredText,
  destination: requiredText,
  notes: z.string().trim(),
})

export const competitorReportSchema = z.object({
  retailer_id: requiredText,
  competitor_brand: requiredText,
  product_name: requiredText,
  price: money,
  shelf_visibility: z.enum(['eye_level', 'mid_shelf', 'low_shelf', 'not_visible']),
  retailer_feedback: z.string().trim(),
  notes: z.string().trim(),
})

export const contentIdeaSchema = z.object({
  title: requiredText,
  platform: requiredText,
  content_type: requiredText,
  hook: z.string().trim(),
  caption: z.string().trim(),
  status: z.enum(['idea', 'drafted', 'approved', 'posted']),
  scheduled_date: z.string().trim(),
  notes: z.string().trim(),
})

export const aiInsightSchema = z.object({
  insight_type: requiredText,
  title: requiredText,
  summary: requiredText,
  recommendation: z.string().trim(),
  priority: z.enum(['low', 'medium', 'high']),
  source_module: requiredText,
})

const operationalScore = z.preprocess(
  rejectBlankNumericInput,
  z.coerce.number().int().min(1).max(5),
)
const timurIntensity = z.preprocess(
  rejectBlankNumericInput,
  z.coerce.number().int().min(0).max(5),
)
const nonNegativeInteger = z.preprocess(
  rejectBlankNumericInput,
  z.coerce.number().int().min(0),
)

export const flavorVersionSchema = z.object({
  product_id: requiredText,
  version_name: requiredText,
  spice_level: operationalScore,
  crunch_level: operationalScore,
  salt_level: operationalScore,
  timur_intensity: timurIntensity,
  notes: z.string().trim(),
})

export const consumptionObservationSchema = z.object({
  tester_name: requiredText,
  flavor_version_id: requiredText,
  finished_pack: z.coerce.boolean(),
  shared_with_others: z.coerce.boolean(),
  asked_to_buy_again: z.coerce.boolean(),
  reaction_notes: z.string().trim(),
})

export const packagingTestSchema = z.object({
  product_id: requiredText,
  test_type: requiredText,
  damage_found: z.coerce.boolean(),
  seal_quality: operationalScore,
  moisture_issue: z.coerce.boolean(),
  shelf_visibility_score: operationalScore,
  notes: z.string().trim(),
})

export const reorderAnalysisSchema = z.object({
  retailer_id: requiredText,
  product_id: requiredText,
  days_to_reorder: nonNegativeInteger,
  reorder_count: nonNegativeInteger,
  payment_delay: nonNegativeInteger,
  notes: z.string().trim(),
})

const operationsFeedTags = z.preprocess((value) => {
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value !== 'string') return ''
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .join(', ')
}, z.string().trim())

export const operationsFeedSchema = z.object({
  category: z.enum([
    'retailer_feedback',
    'product_feedback',
    'packaging_issue',
    'reorder_signal',
    'inventory_issue',
    'competitor_signal',
    'founder_note',
    'field_observation',
  ]),
  title: requiredText,
  summary: requiredText,
  related_module: requiredText,
  priority: z.enum(['low', 'medium', 'high']),
  tags: operationsFeedTags,
  created_by: requiredText,
})

export type ProductInput = z.infer<typeof productSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
export type RetailerInput = z.infer<typeof retailerSchema>
export type OrderInput = z.infer<typeof orderSchema>
export type ProductTestInput = z.infer<typeof productTestSchema>
export type FieldReportInput = z.infer<typeof fieldReportSchema>
export type BatchInput = z.infer<typeof batchSchema>
export type InventoryMovementInput = z.infer<typeof inventoryMovementSchema>
export type CompetitorReportInput = z.infer<typeof competitorReportSchema>
export type ContentIdeaInput = z.infer<typeof contentIdeaSchema>
export type AiInsightInput = z.infer<typeof aiInsightSchema>
export type FlavorVersionInput = z.infer<typeof flavorVersionSchema>
export type ConsumptionObservationInput = z.infer<typeof consumptionObservationSchema>
export type PackagingTestInput = z.infer<typeof packagingTestSchema>
export type ReorderAnalysisInput = z.infer<typeof reorderAnalysisSchema>
export type OperationsFeedInput = z.infer<typeof operationsFeedSchema>
