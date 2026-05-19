export type InsightPriority='low'|'medium'|'high'
export type AiInsight={id:string; insight_type:string; title:string; summary:string; recommendation:string|null; priority:InsightPriority; source_module:string; archived_at:string|null}
