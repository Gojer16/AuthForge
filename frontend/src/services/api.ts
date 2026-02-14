import axios from 'axios';
import type {
  User,
  TOTPAccount,
  TOTPGenerateResponse,
  TOTPVerifyResponse,
  QRDecodeResponse,
  ClockSyncResponse,
  LoginRequest,
  Login2FARequest,
  RegisterRequest,
  Token,
  Setup2FAResponse,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authApi = {
  register: (data: RegisterRequest) =>
    api.post<User>('/auth/register', data),
  
  login: (data: LoginRequest) =>
    api.post<Token>('/auth/login', data),
  
  login2FA: (data: Login2FARequest) =>
    api.post<Token>('/auth/login/2fa', data),
  
  setup2FA: () =>
    api.get<Setup2FAResponse>('/auth/2fa/setup'),
  
  verify2FA: (code: string, secret: string) =>
    api.post('/auth/2fa/verify', { code, secret }),
  
  disable2FA: (code: string) =>
    api.delete('/auth/2fa', { params: { code } }),
  
  getMe: () =>
    api.get<User>('/auth/me'),
};

// TOTP API
export const totpApi = {
  generate: (secret: string) =>
    api.get<TOTPGenerateResponse>('/totp/generate', { params: { secret } }),
  
  verify: (code: string, secret: string, window: number = 1) =>
    api.post<TOTPVerifyResponse>('/totp/verify', { code, secret, window }),
  
  syncClock: (codes: string[], secret: string) =>
    api.post<ClockSyncResponse>('/totp/sync', null, {
      params: { secret },
      data: { codes },
    }),
};

// QR API
export const qrApi = {
  decode: (imageData: string) =>
    api.post<QRDecodeResponse>('/qr/decode', { image_data: imageData }),
  
  generate: (provisioningUri: string) =>
    api.post('/qr/generate', null, { params: { provisioning_uri: provisioningUri } }),
};

// Accounts API
export const accountsApi = {
  getAll: () =>
    api.get<TOTPAccount[]>('/accounts/'),
  
  create: (account: { issuer?: string; account_name: string; secret: string }) =>
    api.post<TOTPAccount>('/accounts/', account),
  
  delete: (id: number) =>
    api.delete(`/accounts/${id}`),
};

export default api;