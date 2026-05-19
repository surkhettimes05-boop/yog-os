import type {
  ConsumptionObservationInput,
  FlavorVersionInput,
  PackagingTestInput,
  ReorderAnalysisInput,
} from '@/lib/validation'

export type {
  ConsumptionObservationInput,
  FlavorVersionInput,
  PackagingTestInput,
  ReorderAnalysisInput,
}

export type FlavorVersion = Omit<FlavorVersionInput, 'notes'> & {
  id: string
  notes: string | null
  created_at: string
}

export type ConsumptionObservation = Omit<ConsumptionObservationInput, 'reaction_notes'> & {
  id: string
  reaction_notes: string | null
  created_at: string
}

export type PackagingTest = Omit<PackagingTestInput, 'notes'> & {
  id: string
  notes: string | null
  created_at: string
}

export type ReorderAnalysis = Omit<ReorderAnalysisInput, 'notes'> & {
  id: string
  notes: string | null
  created_at: string
}

export type FlavorVersionRecentRow = FlavorVersion & {
  product_name: string
}

export type ConsumptionObservationRecentRow = ConsumptionObservation & {
  flavor_version_name: string
  product_name: string
}

export type PackagingTestRecentRow = PackagingTest & {
  product_name: string
}

export type ReorderAnalysisRecentRow = ReorderAnalysis & {
  retailer_name: string
  product_name: string
}

export type FlavorPerformanceSummary = {
  flavor_version_id: string
  product_id: string
  product_name: string
  product_sku: string
  version_name: string
  average_taste_score: number | null
  average_crunch_score: number | null
  repeat_intent_percentage: number
  finished_pack_percentage: number
  complaint_count: number
}

export type PackagingIssueSummary = {
  product_id: string
  product_name: string
  product_sku: string
  issue_count: number
  moisture_issue_count: number
  damage_count: number
  average_shelf_visibility_score: number | null
  latest_issue_note: string | null
}

export type ReorderBehaviorSummary = {
  retailer_id: string
  retailer_name: string
  product_id: string
  product_name: string
  product_sku: string
  average_days_to_reorder: number
  reorder_count: number
  average_payment_delay: number
}

export type ValidationDashboardSummary = {
  best_performing_flavor: string | null
  fastest_reorder_product: string | null
  packaging_issue_count: number
  strongest_repeat_retailer: string | null
}
