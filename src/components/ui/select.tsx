import { clsx } from 'clsx'

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={clsx(
        'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-950 outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/15',
        className,
      )}
      {...props}
    />
  )
}
