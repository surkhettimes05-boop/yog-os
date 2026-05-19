import { clsx } from 'clsx'

type BadgeTone = 'neutral' | 'success' | 'warning' | 'critical'

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-stone-200 text-stone-700',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-900',
  critical: 'bg-red-100 text-red-800',
}

export function Badge({
  className,
  tone = 'neutral',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  )
}

export function StockBadge({ stock, threshold }: { stock: number; threshold: number }) {
  if (stock <= 0) {
    return <Badge tone="critical">Critical</Badge>
  }

  if (stock <= threshold) {
    return <Badge tone="warning">Low stock</Badge>
  }

  return null
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === 'active' || status === 'paid' || status === 'delivered'
      ? 'success'
      : status === 'blocked'
        ? 'critical'
        : status === 'inactive' || status === 'pending' || status === 'partial'
          ? 'warning'
          : 'neutral'

  return <Badge tone={tone}>{formatStatus(status)}</Badge>
}

function formatStatus(status: string) {
  return status
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
