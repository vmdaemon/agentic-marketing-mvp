import { useEffect, useState } from 'react'
import { apiDelete, apiGet, apiPost } from '../lib/api'

export default function ContactList() {
  const [contacts, setContacts] = useState([])
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', tags: '' })

  async function load() {
    const data = await apiGet('/api/contacts')
    setContacts(data)
  }

  useEffect(() => {
    load().catch((e) => setError(String(e)))
  }, [])

  async function create(e) {
    e.preventDefault()
    try {
      setError(null)
      await apiPost('/api/contacts', {
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      })
      setForm({ name: '', email: '', phone: '', tags: '' })
      await load()
    } catch (e2) {
      setError(String(e2))
    }
  }

  async function remove(id) {
    await apiDelete(`/api/contacts/${id}`)
    await load()
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-6">
        <div className="text-xs uppercase tracking-[0.28em] text-[rgba(233,240,245,0.55)]">Audience</div>
        <div className="mt-2 text-lg font-semibold text-white">Contacts</div>
        <div className="text-xs text-[rgba(233,240,245,0.6)]">Seeded with 20 illustrative records.</div>
      </div>

      <div className="glass-panel rounded-3xl p-6">
        <div className="mb-3 text-sm font-semibold text-white">Add Contact</div>
        {error ? <div className="mb-3 text-xs text-[#ff6b7d]">{error}</div> : null}
        <form onSubmit={create} className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <input
            className="rounded-xl border border-[rgba(0,200,5,0.18)] bg-[rgba(16,30,48,0.8)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            className="rounded-xl border border-[rgba(0,200,5,0.18)] bg-[rgba(16,30,48,0.8)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className="rounded-xl border border-[rgba(0,200,5,0.18)] bg-[rgba(16,30,48,0.8)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <input
            className="rounded-xl border border-[rgba(0,200,5,0.18)] bg-[rgba(16,30,48,0.8)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
            placeholder="Tags (comma)"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
          />
          <button className="pill-button md:col-span-4 px-4 py-2 text-sm">Create</button>
        </form>
      </div>

      <div className="glass-panel overflow-hidden rounded-3xl">
        <table className="w-full text-left text-sm text-[rgba(233,240,245,0.85)]">
          <thead className="bg-[rgba(255,255,255,0.05)] text-xs uppercase tracking-[0.15em] text-[rgba(233,240,245,0.6)]">
            <tr>
              <th className="px-4 py-3 font-normal">Name</th>
              <th className="px-4 py-3 font-normal">Email</th>
              <th className="px-4 py-3 font-normal">Phone</th>
              <th className="px-4 py-3 font-normal">Tags</th>
              <th className="px-4 py-3 font-normal"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(255,255,255,0.05)]">
            {contacts.map((c) => (
              <tr key={c.id} className="transition hover:bg-[rgba(255,255,255,0.04)]">
                <td className="px-4 py-3">{c.name}</td>
                <td className="px-4 py-3 text-[rgba(233,240,245,0.75)]">{c.email}</td>
                <td className="px-4 py-3 text-[rgba(233,240,245,0.75)]">{c.phone}</td>
                <td className="px-4 py-3 text-[rgba(233,240,245,0.75)]">{(c.tags || []).join(', ')}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => remove(c.id).catch((e) => setError(String(e)))}
                    className="rounded-full border border-[rgba(255,255,255,0.12)] px-3 py-1 text-xs text-[rgba(233,240,245,0.78)] transition hover:border-[rgba(255,95,122,0.4)] hover:text-[#ff5f7a]"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
