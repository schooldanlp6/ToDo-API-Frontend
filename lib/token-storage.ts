// Persistent storage for the auth JWT — native (iOS/Android) implementation.
//
// Uses expo-secure-store, which keeps the value in the platform keychain /
// keystore (encrypted at rest). expo-secure-store has NO web support, so the
// web build resolves `token-storage.web.ts` instead (Metro picks the `.web`
// extension automatically).
//
// Docs: https://docs.expo.dev/versions/v54.0.0/sdk/securestore/
import * as SecureStore from 'expo-secure-store';

// Key under which the JWT is stored. Only alphanumerics, '.', '-' and '_' are allowed.
const TOKEN_KEY = 'auth.jwt';

export async function getStoredToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function storeToken(token: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } catch {
    // Storage failing shouldn't break sign-in; the in-memory token still works
    // for this session, the user just won't stay logged in after a restart.
  }
}

export async function clearStoredToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // ignore — nothing else we can do if the keychain delete fails
  }
}
