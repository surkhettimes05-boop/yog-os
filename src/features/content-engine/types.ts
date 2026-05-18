export type ContentIdeaStatus = 'idea' | 'drafted' | 'approved' | 'posted'
export type ContentIdea = {
  id: string; title: string; platform: string; content_type: string; hook: string | null;
  caption: string | null; status: ContentIdeaStatus; scheduled_date: string | null; notes: string | null; archived_at: string | null
}
