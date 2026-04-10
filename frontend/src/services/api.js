const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  })

  if (!response.ok) {
    let message = 'Error inesperado'
    try {
      const data = await response.json()
      message =
        data.detail ||
        data.message ||
        data.error ||
        data.title ||
        message
    } catch (e) {
      // noop
    }
    throw new Error(message)
  }

  if (response.status === 204) return null
  return response.json()
}

export const authApi = {
  login: (payload) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  register: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  refresh: (payload) =>
    request('/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  me: (token) =>
    request('/api/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
  listUsers: (token) =>
    request('/api/auth/users', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
}

export const taskApi = {
  summary: (token) =>
    request('/api/dashboard/summary', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
  list: (token, filters = {}) => {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value)
    })
    const qs = params.toString() ? `?${params.toString()}` : ''
    return request(`/api/tasks${qs}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  },
  create: (token, payload) =>
    request('/api/tasks', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    }),
  update: (token, id, payload) =>
    request(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    }),
  remove: (token, id) =>
    request(`/api/tasks/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
}
