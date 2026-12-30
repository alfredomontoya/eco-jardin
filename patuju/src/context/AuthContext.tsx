import { fetchAuthSession, loginRequest, logoutRequest } from '@/lib/authApi';
import type { AppPermissions, AuthSession } from '@/types';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type AuthContextValue = {
  user: AuthSession['user'] | null;
  permissions: AppPermissions;
  status: AuthStatus;
  sessionExpired: boolean;
  clearSession: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const EMPTY_PERMISSIONS: AppPermissions = {
  viewClients: false,
  createClients: false,
  createPosClients: false,
  updateClients: false,
  deleteClients: false,
  restoreClients: false,
  viewCatalog: false,
  manageProducts: false,
  manageSupplies: false,
  manageCombos: false,
  deleteCatalog: false,
  restoreCatalog: false,
  viewSales: false,
  createSales: false,
  confirmSales: false,
  discardSales: false,
  cancelSales: false,
  manageTakeawayFee: false,
  managePointsCampaign: false,
  viewGlobalReports: false,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [sessionExpired, setSessionExpired] = useState(false);

  const applySession = useCallback((next: AuthSession | null, expired = false): void => {
    setSession(next);
    setStatus(next ? 'authenticated' : 'unauthenticated');
    setSessionExpired(expired);
  }, []);

  useEffect(() => {
    let active = true;

    fetchAuthSession()
      .then((current) => {
        if (active) applySession(current);
      })
      .catch(() => {
        if (active) applySession(null);
      });

    return () => {
      active = false;
    };
  }, [applySession]);

  useEffect(() => {
    const handleUnauthorized = (): void => {
      applySession(null, true);
    };

    window.addEventListener('patuju:unauthorized', handleUnauthorized as EventListener);
    return () => window.removeEventListener('patuju:unauthorized', handleUnauthorized as EventListener);
  }, [applySession]);

  const clearSession = useCallback((): void => {
    applySession(null);
  }, [applySession]);

  const login = useCallback(
    async (email: string, password: string): Promise<void> => {
      const next = await loginRequest(email, password);
      applySession(next);
    },
    [applySession],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutRequest();
    } finally {
      applySession(null);
    }
  }, [applySession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      permissions: session?.permissions ?? EMPTY_PERMISSIONS,
      status,
      sessionExpired,
      clearSession,
      login,
      logout,
    }),
    [session, status, sessionExpired, clearSession, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}

