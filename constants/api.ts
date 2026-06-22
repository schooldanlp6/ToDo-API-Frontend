// Single source of truth for where the backend API lives.
//
// The base URL is configured through the `EXPO_PUBLIC_API_URL` environment
// variable (see `.env.example`). Expo's CLI inlines any variable prefixed with
// `EXPO_PUBLIC_` at build time, but ONLY when it is read via static dot-notation
// — `process.env.EXPO_PUBLIC_API_URL`. Destructuring or bracket access will not
// be replaced, so always read it exactly as written below.
//
// Docs: https://docs.expo.dev/guides/environment-variables/
//
// Reminder: `EXPO_PUBLIC_` variables ship in plain text inside the compiled app,
// so never put secrets (private keys, etc.) here.

import { getAuthToken } from '@/lib/auth-token';

// Used when no env var is provided (e.g. a fresh checkout with no `.env`).
// `localhost` works for the web build and an iOS simulator; on a physical
// device or Android emulator point `EXPO_PUBLIC_API_URL` at your machine's LAN
// IP instead (see `.env.example`).
const DEFAULT_API_URL = 'http://localhost:3000';

// Normalised base URL with any trailing slashes removed, so callers can safely
// join paths with a leading "/".
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL).replace(/\/+$/, '');

/**
 * Build a full endpoint URL from a path fragment.
 *
 * @example
 *   apiUrl('/todos')        // -> http://localhost:3000/todos
 *   apiUrl(`/todos/${id}`)  // -> http://localhost:3000/todos/42
 *   apiUrl()                // -> http://localhost:3000
 */
export function apiUrl(path = ''): string {
  if (!path) return API_URL;
  return `${API_URL}/${path.replace(/^\/+/, '')}`;
}

/**
 * `fetch` wrapper for the backend: resolves the path against {@link API_URL} and
 * attaches the bearer JWT (when signed in). Use this for every API call so auth
 * is applied consistently.
 *
 * @example
 *   await apiFetch(endpoints.todos);                       // GET, authorized
 *   await apiFetch(endpoints.todo(id), { method: 'DELETE' });
 */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = getAuthToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(apiUrl(path), { ...init, headers });
}

// Endpoint paths kept in one place so screens don't hardcode strings.
/*
## API Docs
- `GET /todos` -> Alle Todos eines Nutzers (session ID bzw Cookie as header)
- `GET /todos/completed` -> Alle erledigten Todos eines Nutzers (session ID bzw Cookie as header)
- `GET /todos/<id>` -> Ein bestimmtes Todo per id anfragen (session ID bzw Cookie as header)
- `PATCH /todos/<id>` -> Ein bestimmtes Todo per id editieren (session bzw Cookie ID as header)
- `POST /todo` -> Ein bestimmtes Todo erstellen (session ID bzw Cookie as header)
- `POST /user/sign-in` -> user singup (username: , password, ) -> expects: session cookie

Header für alle Todo Requests:
```
Authorization: Bearer <cookie>
```
*/

export const endpoints = {
  todos: '/todos',

  todo: (id: string | number) => `/todos/${id}`,
  toggleTodo: (id: string | number) => `/todos/${id}`,
  getCompletedTodo: (id: string | number) => `/todos/${id}/completed`,
  login: '/user/sign-in',
  signup: '/user/sign-up',
  changePassword: '/user/change-password',
} as const;
