import { OperationsFeedForm } from '@/features/operations-feed/operations-feed-form'
import { OperationsFeedTimeline } from '@/features/operations-feed/operations-feed-timeline'
import { PinnedOperationalInsights } from '@/features/operations-feed/pinned-insights'
import { listOperationsFeedEntries } from '@/features/operations-feed/queries'
import { operationsFeedCategories, operationsFeedPriorities } from '@/features/operations-feed/types'

export default async function OperationsFeedPage({
  searchParams,
}: {
  searchParams?: Promise<{ category?: string; priority?: string; q?: string }>
}) {
  const filters = (await searchParams) ?? {}
  const entries = await listOperationsFeedEntries(filters)

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-950">Daily Operations Feed</h1>
        <p className="mt-1 text-sm text-stone-600">Central operational memory for market signals, field notes, and founder observations.</p>
      </div>
      <form className="grid gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 md:grid-cols-4 md:items-end">
        <label className="space-y-2 text-sm">
          <span className="font-medium">Category</span>
          <select className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2" name="category" defaultValue={filters.category ?? ''}>
            <option value="">All categories</option>
            {operationsFeedCategories.map((category) => <option key={category} value={category}>{category.split('_').join(' ')}</option>)}
          </select>
        </label>
        <label className="space-y-2 text-sm">
          <span className="font-medium">Priority</span>
          <select className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2" name="priority" defaultValue={filters.priority ?? ''}>
            <option value="">All priorities</option>
            {operationsFeedPriorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
          </select>
        </label>
        <label className="space-y-2 text-sm md:col-span-2">
          <span className="font-medium">Search</span>
          <input className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2" name="q" defaultValue={filters.q ?? ''} placeholder="Keyword, module, creator, or tag" />
        </label>
        <button className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-medium text-white md:col-span-4" type="submit">Apply filters</button>
      </form>
      <PinnedOperationalInsights entries={entries} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <OperationsFeedTimeline entries={entries} />
        <OperationsFeedForm />
      </div>
    </section>
  )
}
