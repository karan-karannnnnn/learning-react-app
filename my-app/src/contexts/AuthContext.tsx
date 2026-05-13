import {
  createContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import {
  ssoLogin,
  credentialsLogin,
  signUp as authSignUp,
  requestPasswordReset,
  confirmPasswordReset,
  clearToken,
  getStoredToken,
  decodeToken,
  type SSOProvider,
  type JWTPayload,
} from '../services/authService';

interface AuthState {
  token: string | null;
  user: JWTPayload | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthContextValue extends AuthState {
  loginWithSSO: (provider: SSOProvider) => Promise<void>;
  loginWithCredentials: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  requestReset: (email: string) => Promise<void>;
  confirmReset: (token: string, newPassword: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  // Restore session on mount
  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      const user = decodeToken(token);
      setState({ token, user, isAuthenticated: true, isLoading: false, error: null });
    } else {
      setState((s) => ({ ...s, isLoading: false }));
    }
  }, []);

  const setToken = useCallback((token: string) => {
    const user = decodeToken(token);
    setState({ token, user, isAuthenticated: true, isLoading: false, error: null });
  }, []);

  const setError = useCallback((msg: string) => {
    setState((s) => ({ ...s, isLoading: false, error: msg }));
  }, []);

  const startLoading = useCallback(() => {
    setState((s) => ({ ...s, isLoading: true, error: null }));
  }, []);

  const loginWithSSO = useCallback(async (provider: SSOProvider) => {
    startLoading();
    try { setToken(await ssoLogin(provider)); }
    catch { setError('SSO authentication failed. Please try again.'); }
  }, [startLoading, setToken, setError]);

  const loginWithCredentials = useCallback(async (email: string, password: string) => {
    startLoading();
    try { setToken(await credentialsLogin(email, password)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Login failed.'); }
  }, [startLoading, setToken, setError]);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    startLoading();
    try { setToken(await authSignUp(name, email, password)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Sign-up failed.'); }
  }, [startLoading, setToken, setError]);

  const requestReset = useCallback(async (email: string) => {
    startLoading();
    try {
      await requestPasswordReset(email);
      setState((s) => ({ ...s, isLoading: false, error: null }));
    } catch (e) { setError(e instanceof Error ? e.message : 'Request failed.'); }
  }, [startLoading, setError]);

  const confirmReset = useCallback(async (token: string, newPassword: string) => {
    startLoading();
    try {
      await confirmPasswordReset(token, newPassword);
      setState((s) => ({ ...s, isLoading: false, error: null }));
    } catch (e) { setError(e instanceof Error ? e.message : 'Reset failed.'); }
  }, [startLoading, setError]);

  const logout = useCallback(() => {
    clearToken();
    setState({ token: null, user: null, isAuthenticated: false, isLoading: false, error: null });
  }, []);

  const clearError = useCallback(() => {
    setState((s) => ({ ...s, error: null }));
  }, []);

  return (
    <AuthContext.Provider value={{
      ...state,
      loginWithSSO,
      loginWithCredentials,
      signUp,
      requestReset,
      confirmReset,
      logout,
      clearError,
    }}>
      {children}
    </AuthContext.Provider>
  );
}



