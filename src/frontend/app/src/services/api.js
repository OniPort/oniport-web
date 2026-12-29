const RUNTIME_API_URL =
  typeof window !== 'undefined' && window.__ONIPORT_CONFIG__?.API_BASE_URL
    ? window.__ONIPORT_CONFIG__.API_BASE_URL
    : null;

const API_BASE_URL = (
  RUNTIME_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  '/api/v1'
).replace(/\/+$/, '');


const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function getCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${encodeURIComponent(name)}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : '';
}

async function request(endpoint, options = {}) {
  if (!endpoint.startsWith('/')) {
    throw new Error('Invalid API endpoint path.');
  }

  const method = (options.method || 'GET').toUpperCase();
  const csrfToken = MUTATING_METHODS.has(method) ? getCookie('csrf_token') : '';

  const headers = {
    'Content-Type': 'application/json',
    ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    method,
    credentials: 'include',
    headers
  });

  if (response.status === 204) {
    return null;
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Request failed with status ${response.status}`);
  }

  return response.json();
}

export const apiService = {
  // Authentication (HttpOnly cookie session + server-side logout)
  signup: (payload) =>
    request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  logout: () =>
    request('/auth/logout', {
      method: 'POST'
    }),

  getGoogleOAuthUrl: () => `${API_BASE_URL}/auth/google`,

  // User & Organization Profile
  getProfile: () => request('/users/me'),

  updateProfile: (payload) =>
    request('/users/me', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  // Topology Canvas & Local CLI Bridge
  getTopology: () => request('/topology'),

  saveTopologyNode: (node) =>
    request('/topology/nodes', {
      method: 'POST',
      body: JSON.stringify(node)
    }),

  deleteTopologyNode: (nodeId) =>
    request(`/topology/nodes/${encodeURIComponent(nodeId)}`, {
      method: 'DELETE'
    }),

  clearTopologyCanvas: () =>
    request('/topology', {
      method: 'DELETE'
    }),

  saveTopologyLink: (link) =>
    request('/topology/links', {
      method: 'POST',
      body: JSON.stringify(link)
    }),

  connectDeviceCli: (nodeId, cliConfig) =>
    request(`/topology/nodes/${encodeURIComponent(nodeId)}/connect-cli`, {
      method: 'POST',
      body: JSON.stringify(cliConfig)
    }),

  disconnectDeviceCli: (nodeId) =>
    request(`/topology/nodes/${encodeURIComponent(nodeId)}/disconnect-cli`, {
      method: 'POST'
    }),

  // Telemetry Rollout Endpoint
  getTelemetryStatus: () => request('/telemetry/status')
};