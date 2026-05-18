import { clsx } from 'clsx'

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx(
        'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-950 outline-none transition placeholder:text-stone-400 focus:border-amber-700 focus:ring-2 focus:ring-amber-700/15 read-only:bg-stone-100',
        className,
      )}
      {...props}
    />
  )
}
