/**
 * Mock auth service (SSO + email/password).
 * In production replace each function body with real API calls.
 * The backend would issue and verify signed JWTs; here we build unsigned demo tokens.
 */
import axios from 'axios';

// VITE_BACKEND_URL is exposed to the browser via the VITE_ prefix.
// The Vite dev proxy also reads it (vite.config.ts) to forward /api → backend.
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL ?? '/api';

export type SSOProvider = 'google' | 'microsoft' | 'github';
export type AuthProvider = SSOProvider | 'credentials';

export interface JWTPayload {
  sub: string;
  name: string;
  email: string;
  picture: string;
  provider: AuthProvider;
  iat: number;
  exp: number;
}

// ── JWT helpers ───────────────────────────────────────────────────────────────

const TOKEN_KEY = 'auth_token';

/** Build a base64url-encoded unsigned mock JWT (header.payload.signature). */
function createMockJWT(payload: JWTPayload): string {
  const b64 = (obj: object) =>
    btoa(JSON.stringify(obj))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

  const header = b64({ alg: 'HS256', typ: 'JWT' });
  const body = b64(payload);
  // In a real app the backend signs this; here we use a placeholder signature.
  const signature = b64({ mock: true });
  return `${header}.${body}.${signature}`;
}

/** Decode the payload from a JWT string without verifying the signature. */
export function decodeToken(token: string): JWTPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const decoded = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded) as JWTPayload;
  } catch {
    return null;
  }
}

/** Returns the stored JWT from localStorage, or null if absent / expired. */
export function getStoredToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const payload = decodeToken(token);
  if (!payload) return null;
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp < now) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return token;
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

// ── SSO login ─────────────────────────────────────────────────────────────────

const MOCK_SSO_USERS: Record<SSOProvider, Omit<JWTPayload, 'iat' | 'exp'>> = {
  google: {
    sub: 'google-001',
    name: 'Alex Johnson',
    email: 'alex.johnson@gmail.com',
    picture: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=4285F4&color=fff',
    provider: 'google',
  },
  microsoft: {
    sub: 'ms-001',
    name: 'Jordan Smith',
    email: 'jordan.smith@outlook.com',
    picture: 'https://ui-avatars.com/api/?name=Jordan+Smith&background=00A4EF&color=fff',
    provider: 'microsoft',
  },
  github: {
    sub: 'gh-001',
    name: 'Taylor Brown',
    email: 'taylor.brown@github.com',
    picture: 'https://ui-avatars.com/api/?name=Taylor+Brown&background=24292e&color=fff',
    provider: 'github',
  },
};

/**
 * Simulate an SSO login for the given provider.
 * Replace the body with a real OAuth redirect/token-exchange in production.
 */
export async function ssoLogin(provider: SSOProvider): Promise<string> {
  await new Promise((res) => setTimeout(res, 1000));
  const now = Math.floor(Date.now() / 1000);
  const payload: JWTPayload = { ...MOCK_SSO_USERS[provider], iat: now, exp: now + 3600 };
  const token = createMockJWT(payload);
  localStorage.setItem(TOKEN_KEY, token);
  return token;
}

// ── Credential-based login ────────────────────────────────────────────────────

/**
 * Sign in with email + password.
 * Throws a user-readable string on failure.
 */
export async function credentialsLogin(email: string, password: string): Promise<string> {
  try {
    
    const response = await axios.post<{ token: string }>(
      `${API_BASE_URL}/auth/login`,
      { email, password },
    );
    const token = response.data.token;
    localStorage.setItem(TOKEN_KEY, token);
    return token;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response) {
      throw new Error((err.response.data as { message?: string }).message ?? 'Invalid email or password.');
    }
    throw new Error('Network error. Please try again.');
  }
}

// ── Sign-up ───────────────────────────────────────────────────────────────────

/**
 * Register a new user and return a JWT.
 * Throws a user-readable string on failure.
 */
export async function signUp(name: string, email: string, password: string): Promise<string> {
  try {
    const response = await axios.post<{ token: string }>(
      `${API_BASE_URL}/auth/register`,
      { name, email, password },
    );
    const token = response.data.token;
    localStorage.setItem(TOKEN_KEY, token);
    return token;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response) {
      throw new Error((err.response.data as { message?: string }).message ?? 'Registration failed.');
    }
    throw new Error('Network error. Please try again.');
  }
}

// ── Reset password ────────────────────────────────────────────────────────────

/**
 * Step 1 – request a reset link. Sends a request to the backend which will
 * email a signed one-time token to the user.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  try {
    await axios.post(`${API_BASE_URL}/auth/forgot-password`, { email });
  } catch (err) {
    if (axios.isAxiosError(err) && err.response) {
      throw new Error((err.response.data as { message?: string }).message ?? 'Request failed.');
    }
    throw new Error('Network error. Please try again.');
  }
}

/**
 * Step 2 – set a new password, gated by the reset token sent to the user's email.
 * Throws a user-readable string on failure.
 */
export async function confirmPasswordReset(token: string, newPassword: string): Promise<void> {
  try {
    await axios.post(`${API_BASE_URL}/auth/reset-password`, { token, newPassword });
  } catch (err) {
    if (axios.isAxiosError(err) && err.response) {
      throw new Error((err.response.data as { message?: string }).message ?? 'Password reset failed.');
    }
    throw new Error('Network error. Please try again.');
  }
}

