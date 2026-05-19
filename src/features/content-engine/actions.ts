'use server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { contentIdeaSchema } from '@/lib/validation'
export type ContentIdeaActionState={status:'idle'}|{status:'success';message:string}|{status:'error';message:string;fieldErrors?:Partial<Record<keyof z.infer<typeof contentIdeaSchema>,string[]>>}
const payload=(f:FormData)=>({title:f.get('title')??'',platform:f.get('platform')??'',content_type:f.get('content_type')??'',hook:f.get('hook')??'',caption:f.get('caption')??'',status:f.get('status')??'',scheduled_date:f.get('scheduled_date')??'',notes:f.get('notes')??''})
const invalid=(e:z.ZodError<z.infer<typeof contentIdeaSchema>>):ContentIdeaActionState=>({status:'error',message:'Please correct the highlighted fields.',fieldErrors:e.flatten().fieldErrors})
export async function createContentIdea(_:ContentIdeaActionState,f:FormData):Promise<ContentIdeaActionState>{const p=contentIdeaSchema.safeParse(payload(f)); if(!p.success)return invalid(p.error); const s=await createClient(); const {error}=await s.from('content_ideas').insert(p.data); if(error)return{status:'error',message:error.message}; revalidatePath('/content-engine'); return{status:'success',message:'Content idea created.'}}
export async function updateContentIdea(id:string,_:ContentIdeaActionState,f:FormData):Promise<ContentIdeaActionState>{const p=contentIdeaSchema.safeParse(payload(f)); if(!p.success)return invalid(p.error); const s=await createClient(); const {error}=await s.from('content_ideas').update(p.data).eq('id',id); if(error)return{status:'error',message:error.message}; revalidatePath('/content-engine'); return{status:'success',message:'Content idea updated.'}}
export async function archiveContentIdea(id:string):Promise<ContentIdeaActionState>{const s=await createClient(); const {error}=await s.from('content_ideas').update({archived_at:new Date().toISOString()}).eq('id',id); if(error)return{status:'error',message:error.message}; revalidatePath('/content-engine'); return{status:'success',message:'Content idea archived.'}}
