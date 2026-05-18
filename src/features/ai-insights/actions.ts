'use server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { aiInsightSchema } from '@/lib/validation'
import { createClient } from '@/lib/supabase/server'
export type AiInsightActionState={status:'idle'}|{status:'success';message:string}|{status:'error';message:string;fieldErrors?:Partial<Record<keyof z.infer<typeof aiInsightSchema>,string[]>>}
const payload=(f:FormData)=>({insight_type:f.get('insight_type')??'',title:f.get('title')??'',summary:f.get('summary')??'',recommendation:f.get('recommendation')??'',priority:f.get('priority')??'',source_module:f.get('source_module')??''})
const invalid=(e:z.ZodError<z.infer<typeof aiInsightSchema>>):AiInsightActionState=>({status:'error',message:'Please correct the highlighted fields.',fieldErrors:e.flatten().fieldErrors})
export async function createAiInsight(_:AiInsightActionState,f:FormData):Promise<AiInsightActionState>{const p=aiInsightSchema.safeParse(payload(f)); if(!p.success)return invalid(p.error); const s=await createClient(); const {error}=await s.from('ai_insights').insert(p.data); if(error)return{status:'error',message:error.message}; revalidatePath('/ai-insights'); return{status:'success',message:'Insight created.'}}
export async function updateAiInsight(id:string,_:AiInsightActionState,f:FormData):Promise<AiInsightActionState>{const p=aiInsightSchema.safeParse(payload(f)); if(!p.success)return invalid(p.error); const s=await createClient(); const {error}=await s.from('ai_insights').update(p.data).eq('id',id); if(error)return{status:'error',message:error.message}; revalidatePath('/ai-insights'); return{status:'success',message:'Insight updated.'}}
export async function archiveAiInsight(id:string):Promise<AiInsightActionState>{const s=await createClient(); const {error}=await s.from('ai_insights').update({archived_at:new Date().toISOString()}).eq('id',id); if(error)return{status:'error',message:error.message}; revalidatePath('/ai-insights'); return{status:'success',message:'Insight archived.'}}
