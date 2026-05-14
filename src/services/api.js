import axios from 'axios'

// ─── Base URL ────────────────────────────────────────────────────────────────
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// ─── Axios Instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ─── Request Interceptor — attach JWT ─────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ─── Response Interceptor — handle 401 ────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth API ─────────────────────────────────────────────────────────────────
export const authAPI = {
  sendRegistrationOtp: (email) =>
    api.post('/auth/register/send-otp', { email }),
  register: (payload) =>
    api.post('/auth/register', payload),
  sendLoginOtp: (email) =>
    api.post('/auth/login/send-otp', { email }),
  login: (email, otp) =>
    api.post('/auth/login', { email, otp }),
}

// ─── User API ─────────────────────────────────────────────────────────────────
export const userAPI = {
  getMe: () => api.get('/user/me'),
}

// ─── Admin API ────────────────────────────────────────────────────────────────
export const adminAPI = {
  getAllUsers:   ()    => api.get('/admin/users'),
  getUserById:  (id)  => api.get(`/admin/users/${id}`),
  toggleActive: (id)  => api.patch(`/admin/users/${id}/toggle-active`),
}

// ─── Super Admin API ──────────────────────────────────────────────────────────
export const superAdminAPI = {
  createUser: (payload) => api.post('/superadmin/users', payload),
  deleteUser: (id)      => api.delete(`/superadmin/users/${id}`),
}

// ─── Workflow API ─────────────────────────────────────────────────────────────
export const workflowAPI = {
  create: (payload) =>
    api.post('/v1/workflows', payload),
  list: (params = {}) =>
    api.get('/v1/workflows', { params }),
  getById: (id) =>
    api.get(`/v1/workflows/${id}`),
  update: (id, payload) =>
    api.patch(`/v1/workflows/${id}`, payload),
  delete: (id) =>
    api.delete(`/v1/workflows/${id}`),
  rotateSecret: (id) =>
    api.post(`/v1/workflows/${id}/rotate-secret`),
}

// ─── Workflow Runs API ────────────────────────────────────────────────────────
export const workflowRunAPI = {
  list: (workflowId, params = {}) =>
    api.get(`/v1/workflows/${workflowId}/runs`, { params }),
  get: (workflowId, runId) =>
    api.get(`/v1/workflows/${workflowId}/runs/${runId}`),
  start: (workflowId, payload = {}) =>
    api.post(`/v1/workflows/${workflowId}/runs/start`, payload),
  end: (workflowId, runId, payload) =>
    api.post(`/v1/workflows/${workflowId}/runs/${runId}/end`, payload),
  startViaWebhook: (workflowId, payload, signature) =>
    api.post(`/v1/workflows/${workflowId}/runs/start`, payload, {
      headers: { 'X-Webhook-Signature': signature },
    }),
  endViaWebhook: (workflowId, runId, payload, signature) =>
    api.post(`/v1/workflows/${workflowId}/runs/${runId}/end`, payload, {
      headers: { 'X-Webhook-Signature': signature },
    }),
}

// ─── Alert Rules API ──────────────────────────────────────────────────────────
export const alertRuleAPI = {
  create: (payload) =>
    api.post('/v1/alert-rules', payload),
  list: () =>
    api.get('/v1/alert-rules'),
  delete: (id) =>
    api.delete(`/v1/alert-rules/${id}`),
}

// ─── Notification Channels API ────────────────────────────────────────────────
export const notificationChannelAPI = {
  create: (payload) =>
    api.post('/v1/channels', payload),
  list: () =>
    api.get('/v1/channels'),
  delete: (id) =>
    api.delete(`/v1/channels/${id}`),
}

// ─── Alert Events API ─────────────────────────────────────────────────────────
export const alertEventAPI = {
  list: (params = {}) =>
    api.get('/v1/alerts', { params }),
}

// ─── ADD TO YOUR EXISTING api.js ─────────────────────────────────────────────
 
// ─── SLA Violations API ───────────────────────────────────────────────────────
export const violationAPI = {
  // Get violations for a specific workflow (paginated)
  listByWorkflow: (workflowId, params = {}) =>
    api.get(`/v1/violations/workflow/${workflowId}`, { params }),
 
  // Get all violations for current user (paginated)
  listMine: (params = {}) =>
    api.get('/v1/violations', { params }),
 
  // Summary counts by type (for dashboard metrics)
  summary: () =>
    api.get('/v1/violations/summary'),
}

// ─── Rule Engine API ──────────────────────────────────────────────────────────
export const ruleAPI = {
  // Create a new rule for a workflow
  create: (payload) =>
    api.post('/v1/rules', payload),
 
  // List all rules for the authenticated user (paginated)
  list: (params = {}) =>
    api.get('/v1/rules', { params }),
 
  // List rules scoped to a specific workflow
  listByWorkflow: (workflowId, params = {}) =>
    api.get(`/v1/rules/workflow/${workflowId}`, { params }),
 
  // Get a single rule by ID
  getById: (id) =>
    api.get(`/v1/rules/${id}`),
 
  // Patch-update a rule
  update: (id, payload) =>
    api.patch(`/v1/rules/${id}`, payload),
 
  // Hard-delete a rule
  delete: (id) =>
    api.delete(`/v1/rules/${id}`),
}

export const billingAPI = {
  // Get all available plans
  getPlans: () =>
    api.get('/billing/plans'),
 
  // Get current user's subscription
  getSubscription: () =>
    api.get('/billing/subscription'),
 
  // Get current usage vs limits
  getUsage: () =>
    api.get('/billing/usage'),
 
  // Create Stripe checkout session for a plan
  createCheckoutSession: (planType) =>
    api.post('/billing/create-checkout-session', { planType }),
 
  // Cancel subscription (sets cancel_at_period_end = true)
  cancelSubscription: () =>
    api.post('/billing/cancel'),
 
  // Upgrade/change plan
  upgradePlan: (planType) =>
    api.post(`/billing/upgrade?planType=${planType}`),
}

// ─── ADD TO YOUR EXISTING api.js (after billingAPI) ─────────────────────────
 
export const orgAPI = {
  // Create a new organization
  create: (payload) =>
    api.post('/orgs', payload),
 
  // List all orgs the current user belongs to
  list: () =>
    api.get('/orgs'),
 
  // Get single org by id
  getById: (id) =>
    api.get(`/orgs/${id}`),
 
  // Delete org (owner only)
  delete: (id) =>
    api.delete(`/orgs/${id}`),
 
  // List members of an org
  listMembers: (id) =>
    api.get(`/orgs/${id}/members`),
 
  // Update a member's role
  updateMemberRole: (orgId, userId, role) =>
    api.patch(`/orgs/${orgId}/members/${userId}/role`, null, { params: { role } }),
 
  // Remove a member
  removeMember: (orgId, userId) =>
    api.delete(`/orgs/${orgId}/members/${userId}`),
 
  // Invite a user by email
  invite: (orgId, payload) =>
    api.post(`/orgs/${orgId}/invite`, payload),
 
  // Accept an invite via token
  join: (orgId, token) =>
    api.post(`/orgs/${orgId}/join`, null, { params: { token } }),
}
 

export default api