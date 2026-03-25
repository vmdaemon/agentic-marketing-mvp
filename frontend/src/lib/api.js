const API_BASE = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8000'

function getCookie(name) {
  const parts = document.cookie.split(';').map((p) => p.trim())
  for (const part of parts) {
    if (part.startsWith(`${name}=`)) return decodeURIComponent(part.slice(name.length + 1))
  }
  return ''
}

let _csrfHeaderName = 'x-csrf-token'
let _csrfCookieName = 'lp_csrf'

export async function initAuthConfig() {
  try {
    const res = await fetch(`${API_BASE}/api/auth/config`, { credentials: 'include' })
    if (!res.ok) return
    const cfg = await res.json()
    _csrfHeaderName = cfg.csrf_header_name || _csrfHeaderName
    _csrfCookieName = cfg.csrf_cookie_name || _csrfCookieName
  } catch {
    // ignore
  }
}

function withAuth(options = {}) {
  return {
    credentials: 'include',
    ...options,
  }
}

function withJsonHeaders(headers = {}) {
  return { 'Content-Type': 'application/json', ...headers }
}

function withCsrf(headers = {}) {
  const token = getCookie(_csrfCookieName)
  return token ? { ...headers, [_csrfHeaderName]: token } : headers
}

export async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`, withAuth())
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: withCsrf(withJsonHeaders()),
    body: JSON.stringify(body ?? {}),
    ...withAuth(),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function apiPut(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: withCsrf(withJsonHeaders()),
    body: JSON.stringify(body ?? {}),
    ...withAuth(),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function apiDelete(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'DELETE',
    headers: withCsrf({}),
    ...withAuth(),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function authLogin(email, password) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: withJsonHeaders(),
    body: JSON.stringify({ email, password }),
    ...withAuth(),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function authLogout() {
  const res = await fetch(`${API_BASE}/api/auth/logout`, {
    method: 'POST',
    headers: withCsrf(withJsonHeaders()),
    body: JSON.stringify({}),
    ...withAuth(),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function authMe() {
  const res = await fetch(`${API_BASE}/api/auth/me`, withAuth())
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
