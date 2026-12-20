const TOKEN_KEY = 'approvedesk_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),

  // Requests
  getMeta: () => request('/requests/meta'),
  getStats: () => request('/requests/stats'),
  getHistory: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    return request(`/requests/history${qs ? `?${qs}` : ''}`);
  },
  getRequests: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    return request(`/requests${qs ? `?${qs}` : ''}`);
  },
  getRequest: (id) => request(`/requests/${id}`),
  createRequest: (payload) =>
    request('/requests', { method: 'POST', body: JSON.stringify(payload) }),
  decideRequest: (id, payload) =>
    request(`/requests/${id}/decision`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteRequest: (id) => request(`/requests/${id}`, { method: 'DELETE' }),
};
