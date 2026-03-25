import { lazy, Suspense, useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import Login from './components/Login'
import { authMe, initAuthConfig } from './lib/api'

const CampaignBuilder = lazy(() => import('./components/CampaignBuilder'))
const ContactList = lazy(() => import('./components/ContactList'))
const Analytics = lazy(() => import('./components/Analytics'))
const Templates = lazy(() => import('./components/Templates'))
const SmsLogs = lazy(() => import('./components/SmsLogs'))

function App() {
  const [active, setActive] = useState('campaigns')
  const [incomingTemplate, setIncomingTemplate] = useState(null)
  const [authState, setAuthState] = useState({ status: 'loading', user: null })

  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0'

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        await initAuthConfig()
        const me = await authMe()
        if (!cancelled) setAuthState({ status: 'authed', user: me })
      } catch {
        if (!cancelled) setAuthState({ status: 'anon', user: null })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  function handleUseTemplate(template) {
    if (!template) return
    setIncomingTemplate({ template, appliedAt: Date.now() })
    setActive('campaigns')
  }

  if (authState.status === 'loading') {
    return (
      <div className="flex min-h-full items-center justify-center bg-[radial-gradient(circle_at_top_right,_rgba(0,200,5,0.16),_transparent_45%),_linear-gradient(135deg,#f4fbff,#d9ecff)] px-4 py-12">
        <div className="rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[rgba(5,14,22,0.68)] p-6 text-sm text-[rgba(233,240,245,0.7)]">
          Loading…
        </div>
      </div>
    )
  }

  if (authState.status !== 'authed') {
    return (
      <Login
        appVersion={appVersion}
        onLoggedIn={async () => {
          const me = await authMe()
          setAuthState({ status: 'authed', user: me })
        }}
      />
    )
  }

  return (
    <div className="flex min-h-full bg-[radial-gradient(circle_at_top_right,_rgba(0,200,5,0.16),_transparent_45%),_linear-gradient(135deg,#f4fbff,#d9ecff)]">
      <Sidebar active={active} onNavigate={setActive} />
      <div className="flex-1 overflow-auto px-4 pb-12 pt-6 sm:px-6 lg:px-12">
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-[rgba(0,200,5,0.35)] bg-black px-4 py-3 text-xs text-white shadow-[0_24px_48px_rgba(0,0,0,0.5)] lg:hidden">
          <div>
            <div className="text-[0.65rem] uppercase tracking-[0.3em] text-[rgba(255,255,255,0.6)]">Agentic</div>
            <div className="mt-1 text-base font-semibold text-white">Marketing Command</div>
            <div className="mt-1 text-[11px] text-[rgba(255,255,255,0.55)]">v{appVersion}</div>
          </div>
          <div className="inline-flex rounded-full border border-[rgba(0,200,5,0.4)] bg-[rgba(0,0,0,0.6)]">
            {['campaigns', 'templates', 'contacts', 'analytics'].map((key) => (
              <button
                key={key}
                onClick={() => setActive(key)}
                className={`px-4 py-2 text-xs font-semibold ${
                  active === key ? 'bg-[rgba(0,200,5,0.2)] text-white' : 'text-[rgba(255,255,255,0.7)]'
                } rounded-full`}
              >
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="mx-auto max-w-6xl space-y-10">
          <Suspense
            fallback={
              <div className="rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[rgba(5,14,22,0.68)] p-6 text-sm text-[rgba(233,240,245,0.7)]">
                Loading module…
              </div>
            }
          >
            {active === 'campaigns' ? (
              <CampaignBuilder
                incomingTemplate={incomingTemplate}
                onTemplateConsumed={() => setIncomingTemplate(null)}
              />
            ) : null}
            {active === 'templates' ? <Templates onUseTemplate={handleUseTemplate} /> : null}
            {active === 'contacts' ? <ContactList /> : null}
             {active === 'analytics' ? <Analytics /> : null}
             {active === 'sms_logs' ? <SmsLogs /> : null}
           </Suspense>
        </div>
      </div>
    </div>
  )
}

export default App
