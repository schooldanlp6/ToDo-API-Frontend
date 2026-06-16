// Persistent storage for the auth JWT — web implementation.
//
// expo-secure-store has no web support, so on web we fall back to localStorage.
// Note this is NOT encrypted and is readable by any JS on the origin — fine for
// a bearer JWT in this app, but don't store anything more sensitive here.
//
// Metro resolves this `.web.ts` file for the web build in place of
// `token-storage.ts`, so the SecureStore import is never bundled for web.

const TOKEN_KEY = 'auth.jwt';

export async function getStoredToken(): Promise<string | null> {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    // localStorage can throw (e.g. SSR / privacy mode)
    return null;
  }
}

export async function storeToken(token: string): Promise<void> {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore — session still works in-memory, just won't persist
  }
}

export async function clearStoredToken(): Promise<void> {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}
