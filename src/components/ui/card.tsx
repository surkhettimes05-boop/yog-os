import { clsx } from 'clsx'
import type { ComponentPropsWithoutRef, ElementType } from 'react'

type CardProps<T extends ElementType> = {
  as?: T
} & ComponentPropsWithoutRef<T>

export function Card<T extends ElementType = 'div'>({
  as,
  className,
  ...props
}: CardProps<T>) {
  const Component = as ?? 'div'

  return (
    <Component
      className={clsx('rounded-2xl border border-stone-200 bg-stone-50 shadow-sm', className)}
      {...props}
    />
  )
}
