// In-memory mirror of the current JWT.
//
// The auth context owns the source of truth and keeps this in sync (on boot,
// sign-in and sign-out). `apiFetch` reads it synchronously so every request can
// attach the `Authorization` header without awaiting persistent storage.
//
// This lives in its own module (rather than the auth context) so non-React code
// like `apiFetch` can import it without creating a circular dependency.

let currentToken: string | null = null;

export function setAuthToken(token: string | null): void {
  currentToken = token;
}

export function getAuthToken(): string | null {
  return currentToken;
}

// Pull a JWT out of an auth API response, tolerating the common field names.
export function extractToken(data: unknown): string | null {
  if (data == null || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;
  const candidate = obj.token ?? obj.access_token ?? obj.accessToken ?? obj.jwt;
  return typeof candidate === 'string' && candidate.length > 0 ? candidate : null;
}
