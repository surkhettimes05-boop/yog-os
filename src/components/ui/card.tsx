import { clsx } from 'clsx'

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx('rounded-2xl border border-stone-200 bg-stone-50 shadow-sm', className)}
      {...props}
    />
  )
}
