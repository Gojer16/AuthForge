export interface User {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  is_2fa_enabled: boolean;
  created_at: string;
}

export interface TOTPAccount {
  id: number;
  issuer?: string;
  account_name: string;
  code?: string;
  remaining_seconds?: number;
  created_at: string;
}

export interface TOTPGenerateResponse {
  code: string;
  expires_at: number;
  remaining_seconds: number;
  period: number;
}

export interface TOTPVerifyResponse {
  valid: boolean;
  window_used?: number;
  message: string;
}

export interface QRDecodeResponse {
  success: boolean;
  secret?: string;
  issuer?: string;
  account_name?: string;
  algorithm?: string;
  digits?: number;
  period?: number;
  provisioning_uri?: string;
  message: string;
}

export interface ClockSyncResponse {
  drift_detected: boolean;
  offset_seconds: number;
  adjusted_window: number;
  message: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface Login2FARequest extends LoginRequest {
  totp_code: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface Setup2FAResponse {
  secret: string;
  qr_code_url: string;
  provisioning_uri: string;
  manual_entry_key: string;
}