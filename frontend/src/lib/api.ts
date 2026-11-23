const getLocalItem = (key: string) => {
  if (typeof window !== 'undefined') {
    return window.localStorage.getItem(key);
  }
  return null;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? getLocalItem('roomsync_token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  // Handle FormData where Content-Type is auto-managed
  if (options.body instanceof FormData) {
    delete (headers as any)['Content-Type'];
  }
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ detail: "Network request failed" }));
    throw new Error(errorData.detail || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Auth
  requestOtp: (phone: string) => apiFetch('/auth/request-otp', { method: 'POST', body: JSON.stringify({ phone }) }),
  verifyOtp: (phone: string, otp_code: string, role?: string) =>
    apiFetch('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ phone, otp_code, role }) }),
  getMe: () => apiFetch('/auth/me'),

  // Profile & Preferences
  updateProfile: (data: any) => apiFetch('/users/profile', { method: 'PUT', body: JSON.stringify(data) }),
  updatePreferences: (data: any) => apiFetch('/users/preferences', { method: 'PUT', body: JSON.stringify(data) }),
  getProfilePreview: (userId: string) => apiFetch(`/users/${userId}/preview`),

  // Listings
  searchListings: (params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/listings?${query}`);
  },
  getListing: (id: string) => apiFetch(`/listings/${id}`),
  createListing: (data: any) => apiFetch('/listings', { method: 'POST', body: JSON.stringify(data) }),
  uploadMedia: (id: string, formData: FormData) => apiFetch(`/listings/${id}/media`, { method: 'POST', body: formData }),

  // Applications
  createApplication: (property_id: string, note: string) => apiFetch('/applications', { method: 'POST', body: JSON.stringify({ property_id, note }) }),
  getMyApplications: () => apiFetch('/applications/me'),
  getApplication: (id: string) => apiFetch(`/applications/${id}`),
  decideApplication: (id: string, action: string) => apiFetch(`/applications/${id}/decide`, { method: 'POST', body: JSON.stringify({ action }) }),
  confirmApplication: (id: string, action: string) => apiFetch(`/applications/${id}/confirm`, { method: 'POST', body: JSON.stringify({ action }) }),
  withdrawApplication: (id: string) => apiFetch(`/applications/${id}/withdraw`, { method: 'POST' }),

  // Chat
  getConversations: () => apiFetch('/conversations'),
  getConversation: (id: string) => apiFetch(`/conversations/${id}`),
  getMessages: (id: string) => apiFetch(`/conversations/${id}/messages`),
  sendMessage: (id: string, content: string) => apiFetch(`/conversations/${id}/messages`, { method: 'POST', body: JSON.stringify({ content }) }),
  shareExactAddress: (id: string) => apiFetch(`/conversations/${id}/share-address`, { method: 'POST' }),
  sharePhone: (id: string) => apiFetch(`/conversations/${id}/share-phone`, { method: 'POST' }),

  // Trust
  getTrustCard: (targetType: string, targetId: string) => apiFetch(`/trust/card/${targetType}/${targetId}`),
  verifyDemoId: (data: any) => apiFetch('/trust/demo-id', { method: 'POST', body: JSON.stringify(data) }),
  requestFreshVideoChallenge: (propertyId: string) => apiFetch(`/trust/fresh-video/challenge?property_id=${propertyId}`, { method: 'POST' }),
  submitFreshVideo: (formData: FormData) => apiFetch('/trust/fresh-video/submit', { method: 'POST', body: formData }),

  // Safety & Moderation
  blockUser: (blocked_user_id: string, reason?: string) => apiFetch('/safety/block', { method: 'POST', body: JSON.stringify({ blocked_user_id, reason }) }),
  unblockUser: (blocked_user_id: string, blocker_id?: string) => apiFetch('/safety/unblock', { method: 'POST', body: JSON.stringify({ blocked_user_id, blocker_id }) }),
  getBlockedUsers: () => apiFetch('/safety/blocked'),
  reportEntity: (data: any) => apiFetch('/safety/report', { method: 'POST', body: JSON.stringify(data) }),
  submitAppeir: (data: any) => apiFetch('/safety/appeir', { method: 'POST', body: JSON.stringify(data) }),
  submitAppeal: (data: any) => apiFetch('/safety/appeal', { method: 'POST', body: JSON.stringify(data) }),
  toggleSaveListing: (propertyId: string) => apiFetch(`/safety/save-listing/${propertyId}`, { method: 'POST' }),
  getSavedListings: () => apiFetch('/safety/saved-listings'),

  // Privacy
  exportData: () => apiFetch('/privacy/export-data'),
  deleteAccount: () => apiFetch('/privacy/delete-account', { method: 'POST' }),

  // Admin
  getAdminDashboard: () => apiFetch('/admin/dashboard'),
  getAdminCases: (status?: string) => apiFetch(`/admin/cases?status_filter=${status || 'all'}`),
  decideAdminCase: (id: string, action: string, decision_notes: string) => apiFetch(`/admin/cases/${id}/decide`, { method: 'POST', body: JSON.stringify({ action, decision_notes }) }),
  getAuditLogs: () => apiFetch('/admin/audit-logs')
};