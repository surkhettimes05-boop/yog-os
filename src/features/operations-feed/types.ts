import type { OperationsFeedInput } from '@/lib/validation'

export type OperationsFeedCategory = OperationsFeedInput['category']
export type OperationsFeedPriority = OperationsFeedInput['priority']

export type OperationsFeedEntry = Omit<OperationsFeedInput, 'tags'> & {
  id: string
  tags: string[]
  created_at: string
}

export type OperationsFeedFilters = {
  category?: string
  priority?: string
  q?: string
}

export const operationsFeedCategories: OperationsFeedCategory[] = [
  'retailer_feedback',
  'product_feedback',
  'packaging_issue',
  'reorder_signal',
  'inventory_issue',
  'competitor_signal',
  'founder_note',
  'field_observation',
]

export const operationsFeedPriorities: OperationsFeedPriority[] = ['high', 'medium', 'low']
