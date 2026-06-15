import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

// Tracks whether the user is signed in. Drives the route guards in app/_layout.tsx.
type AuthContextValue = {
  isAuthenticated: boolean;
  // Whatever the API (or the test backdoor) returned on a successful auth
  user: unknown;
  signIn: (user: unknown) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  isAuthenticated: false,
  user: null,
  signIn: () => {},
  signOut: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<unknown>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: user != null,
      user,
      signIn: setUser,
      signOut: () => setUser(null),
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
