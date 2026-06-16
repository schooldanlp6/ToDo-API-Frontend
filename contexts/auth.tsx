import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { extractToken, setAuthToken } from '@/lib/auth-token';
import { clearStoredToken, getStoredToken, storeToken } from '@/lib/token-storage';

// Tracks the signed-in session. The JWT is persisted (see lib/token-storage) so
// the user stays logged in across app restarts. Drives the route guards in
// app/_layout.tsx.
type AuthContextValue = {
  isAuthenticated: boolean;
  // True until the stored token has been read on boot — render a loader, not the
  // auth screen, while this is true so we don't flash sign-in for a logged-in user.
  isLoading: boolean;
  // The current JWT, or null when signed out.
  token: string | null;
  // Call with the auth API response; the JWT is extracted, persisted and applied.
  signIn: (data: unknown) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  isAuthenticated: false,
  isLoading: true,
  token: null,
  signIn: () => {},
  signOut: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On boot, restore any persisted JWT so the session survives a restart.
  useEffect(() => {
    let active = true;
    (async () => {
      const stored = await getStoredToken();
      if (!active) return;
      if (stored) {
        setAuthToken(stored);
        setToken(stored);
      }
      setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: token != null,
      isLoading,
      token,
      signIn: (data: unknown) => {
        const jwt = extractToken(data);
        if (!jwt) {
          // The API authenticated but returned no token — without one we can't
          // make authorized requests or persist the session, so treat it as a
          // failure rather than a half-signed-in state.
          console.warn('Auth response did not contain a JWT; staying signed out.');
          return;
        }
        setAuthToken(jwt); // sync mirror for apiFetch
        setToken(jwt);
        void storeToken(jwt); // persist in the background
      },
      signOut: () => {
        setAuthToken(null);
        setToken(null);
        void clearStoredToken();
      },
    }),
    [token, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
