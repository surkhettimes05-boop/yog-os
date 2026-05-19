import { LoginForm } from '@/features/auth/login-form'

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4">
      <section className="w-full max-w-md rounded-3xl border border-stone-200 bg-stone-50 p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-stone-500">YOG OS</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-stone-950">Sign in</h1>
        <p className="mt-2 text-sm text-stone-600">Access the internal operations workspace.</p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </section>
    </main>
  )
}
