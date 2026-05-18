import { clsx } from 'clsx'

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={clsx(
        'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-950 outline-none transition focus-visible:border-amber-700 focus-visible:ring-2 focus-visible:ring-amber-700/40',
        className,
      )}
      {...props}
    />
  )
}
