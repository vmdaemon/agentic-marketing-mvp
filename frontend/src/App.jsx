import { useState } from 'react'
import Sidebar from './components/Sidebar'
import CampaignBuilder from './components/CampaignBuilder'
import ContactList from './components/ContactList'
import Analytics from './components/Analytics'

function App() {
  const [active, setActive] = useState('campaigns')

  return (
    <div className="flex min-h-full bg-[radial-gradient(circle_at_top_right,_rgba(0,200,5,0.16),_transparent_45%),_linear-gradient(135deg,#f4fbff,#d9ecff)]">
      <Sidebar active={active} onNavigate={setActive} />
      <div className="flex-1 overflow-auto px-4 pb-12 pt-6 sm:px-6 lg:px-12">
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-[rgba(0,200,5,0.35)] bg-black px-4 py-3 text-xs text-white shadow-[0_24px_48px_rgba(0,0,0,0.5)] lg:hidden">
          <div>
            <div className="text-[0.65rem] uppercase tracking-[0.3em] text-[rgba(255,255,255,0.6)]">LaunchPad</div>
            <div className="mt-1 text-base font-semibold text-white">Marketing Command</div>
          </div>
          <div className="inline-flex rounded-full border border-[rgba(0,200,5,0.4)] bg-[rgba(0,0,0,0.6)]">
            {['campaigns', 'contacts', 'analytics'].map((key) => (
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
          {active === 'campaigns' ? <CampaignBuilder /> : null}
          {active === 'contacts' ? <ContactList /> : null}
          {active === 'analytics' ? <Analytics /> : null}
        </div>
      </div>
    </div>
  )
}

export default App
