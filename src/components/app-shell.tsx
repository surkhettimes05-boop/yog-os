import Link from 'next/link'

const navigation = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/products', label: 'Products' },
  { href: '/retailers', label: 'Retailers' },
  { href: '/orders', label: 'Orders' },
  { href: '/product-tests', label: 'Product Tests' },
  { href: '/product-validation', label: 'Product Validation' },
  { href: '/operations-feed', label: 'Operations Feed' },
  { href: '/field-reports', label: 'Field Reports' },
  { href: '/operations-intelligence', label: 'Operations Intelligence' },
  { href: '/inventory', label: 'Inventory' },
  { href: '/competitor-reports', label: 'Competitor Reports' },
  { href: '/content-engine', label: 'Content Engine' },
  { href: '/ai-insights', label: 'AI Insights' },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-100 text-stone-950">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        <aside className="hidden w-64 border-r border-stone-200 bg-stone-50 px-5 py-6 md:block">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-stone-500">YOG OS</p>
          <nav className="mt-8 space-y-1" aria-label="Primary navigation">
            {navigation.map((item) => (
              <Link
                className="block rounded-xl px-3 py-2 text-sm text-stone-700 transition hover:bg-stone-200 hover:text-stone-950"
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-stone-200 bg-stone-50 px-4 py-4 md:px-8">
            <p className="text-sm text-stone-600">Internal operations workspace</p>
          </header>
          <main className="flex-1 p-4 md:p-8">{children}</main>
        </div>
      </div>
    </div>
  )
}
