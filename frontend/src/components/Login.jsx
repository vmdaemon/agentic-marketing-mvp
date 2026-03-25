import { useEffect, useMemo, useState } from 'react'
import { authLogin, initAuthConfig } from '../lib/api'

export default function Login({ appVersion, onLoggedIn }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const canSubmit = useMemo(() => email.trim() && password, [email, password])

  useEffect(() => {
    initAuthConfig()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await authLogin(email, password)
      onLoggedIn?.()
    } catch (err) {
      setError(String(err?.message || err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-[radial-gradient(circle_at_top_right,_rgba(0,200,5,0.16),_transparent_45%),_linear-gradient(135deg,#f4fbff,#d9ecff)] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <div className="text-[0.7rem] font-semibold uppercase tracking-[0.35em] text-[rgba(2,10,18,0.5)]">
              Nudge
            </div>
            <div className="mt-1 text-2xl font-semibold text-[rgba(2,10,18,0.9)]">
              Agentic Marketing Campaigner
            </div>
            <div className="mt-1 text-xs text-[rgba(2,10,18,0.55)]">Sign in to continue</div>
          </div>
          <div className="rounded-full border border-[rgba(0,0,0,0.12)] bg-white/70 px-3 py-1 text-[11px] text-[rgba(2,10,18,0.6)] shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
            v{appVersion}
          </div>
        </div>

        <div className="rounded-3xl border border-[rgba(255,255,255,0.12)] bg-[rgba(5,14,22,0.86)] p-6 shadow-[0_24px_48px_rgba(0,0,0,0.35)]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[rgba(233,240,245,0.75)]">
                Email
              </label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                autoComplete="email"
                placeholder="admin@yourdomain.com"
                className="w-full rounded-2xl border border-[rgba(255,255,255,0.12)] bg-[rgba(0,0,0,0.35)] px-4 py-3 text-sm text-white placeholder:text-[rgba(255,255,255,0.35)] outline-none focus:border-[rgba(0,200,5,0.5)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[rgba(233,240,245,0.75)]">
                Password
              </label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-2xl border border-[rgba(255,255,255,0.12)] bg-[rgba(0,0,0,0.35)] px-4 py-3 text-sm text-white placeholder:text-[rgba(255,255,255,0.35)] outline-none focus:border-[rgba(0,200,5,0.5)]"
              />
            </div>

            {error ? (
              <div className="rounded-2xl border border-[rgba(255,90,90,0.35)] bg-[rgba(255,90,90,0.12)] px-4 py-3 text-sm text-[rgba(255,215,215,0.95)]">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={!canSubmit || submitting}
              className="w-full rounded-2xl border border-[rgba(0,200,5,0.45)] bg-[rgba(0,200,5,0.18)] px-4 py-3 text-sm font-semibold text-white shadow-[0_20px_40px_rgba(0,0,0,0.3)] transition hover:bg-[rgba(0,200,5,0.24)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>

            <div className="pt-1 text-center text-[11px] text-[rgba(233,240,245,0.55)]">
              Uses SESSION_SECRET + ADMIN_EMAIL/ADMIN_PASSWORD on the backend.
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
