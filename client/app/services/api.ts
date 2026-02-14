export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

interface RequestOptions extends RequestInit {
  token?: string;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  
  if (options.token) {
    headers['Authorization'] = `Bearer ${options.token}`;
  }
  
  const response = await fetch(url, {
    ...options,
    headers,
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
    throw new Error(error.detail || `HTTP error! status: ${response.status}`);
  }
  
  return response.json();
}

// Auth API
export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  
  login: (data: { username: string; password: string }) =>
    request<{ access_token: string; refresh_token: string; token_type: string }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  
  login2FA: (data: { username: string; password: string; totp_code: string }) =>
    request<{ access_token: string; refresh_token: string; token_type: string }>('/auth/login/2fa', { method: 'POST', body: JSON.stringify(data) }),
  
  setup2FA: (token: string) =>
    request<{ secret: string; qr_code_url: string; provisioning_uri: string; manual_entry_key: string }>('/auth/2fa/setup', { token }),
  
  verify2FA: (code: string, secret: string, token: string) =>
    request('/auth/2fa/verify', { method: 'POST', token, body: JSON.stringify({ code, secret }) }),
  
  disable2FA: (code: string, token: string) =>
    request('/auth/2fa', { method: 'DELETE', token, body: JSON.stringify({ code }) }),
  
  getMe: (token: string) =>
    request('/auth/me', { token }),
};

// TOTP API
export const totpApi = {
  generate: (secret: string) =>
    request<{ code: string; expires_at: number; remaining_seconds: number; period: number }>(`/totp/generate?secret=${secret}`),
  
  verify: (code: string, secret: string, window: number = 1) =>
    request<{ valid: boolean; window_used?: number; message: string }>('/totp/verify', {
      method: 'POST',
      body: JSON.stringify({ code, secret, window }),
    }),
  
  syncClock: (codes: string[], secret: string) =>
    request<{ drift_detected: boolean; offset_seconds: number; adjusted_window: number; message: string }>('/totp/sync', {
      method: 'POST',
      body: JSON.stringify({ codes, secret }),
    }),
};

// QR API
export const qrApi = {
  decode: (imageData: string) =>
    request<{ success: boolean; secret?: string; issuer?: string; account_name?: string; message: string }>('/qr/decode', {
      method: 'POST',
      body: JSON.stringify({ image_data: imageData }),
    }),
};

// Accounts API
export const accountsApi = {
  getAll: (token: string) =>
    request('/accounts/', { token }),
  
  create: (account: { issuer?: string; account_name: string; secret: string }, token: string) =>
    request('/accounts/', { method: 'POST', token, body: JSON.stringify(account) }),
  
  delete: (id: number, token: string) =>
    request(`/accounts/${id}`, { method: 'DELETE', token }),
};