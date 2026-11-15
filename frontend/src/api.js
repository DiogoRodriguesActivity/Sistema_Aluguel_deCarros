const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

export async function api(path, options = {}) {
  const token = localStorage.getItem('token')
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  })

  if (!res.ok) {
    const body = await res.json()
    throw new Error(body.detail || body.message || `Erro ${res.status}`)
  }
  return res.status === 204 ? null : res.json()
}