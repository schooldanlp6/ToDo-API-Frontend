# Todo App Frontend :)

Frontend (Expo SDK 54 / Expo Router).

## Das Repository klonen

```bash
git clone git@rupprecht.planio.de:rupprecht/teamprojekt-leistungsfach-2026-frontend.git
```

## Setup

```bash
bun install        # or: npm install
cp .env.example .env
bun run start      # or: npx expo start
```

## Configuring the API endpoint

The whole app talks to the backend through **one** configurable base URL. There is
nothing hardcoded in the screens — they all import from [`constants/api.ts`](constants/api.ts).

1. Set the base URL via the `EXPO_PUBLIC_API_URL` environment variable in a `.env`
   file at the project root (copy `.env.example` to get started):

   ```bash
   EXPO_PUBLIC_API_URL=http://localhost:3000
   ```

2. Restart the Expo dev server after changing `.env` — environment variables are
   inlined at build time, so a running bundle won't pick up changes.

Pick the right host for where the app runs:

| Where the app runs            | `EXPO_PUBLIC_API_URL`                         |
| ----------------------------- | --------------------------------------------- |
| Web build / iOS simulator     | `http://localhost:3000`                       |
| Android emulator              | `http://10.0.2.2:3000`                        |
| Physical device (Expo Go)     | `http://<your-computer-LAN-IP>:3000`          |

If `EXPO_PUBLIC_API_URL` is unset, the app falls back to `http://localhost:3000`.

> ⚠️ `EXPO_PUBLIC_` variables are bundled in plain text into the shipped app.
> Never put secrets (API keys, private tokens) in them.

### Using it in code

```ts
import { apiUrl, endpoints } from '@/constants/api';

await fetch(apiUrl(endpoints.todos));          // GET  http://localhost:3000/todos
await fetch(apiUrl(endpoints.todo(42)));       // .../todos/42
await fetch(apiUrl(endpoints.toggleTodo(42))); // .../todos/42/toggle
```

`apiUrl(path)` joins the configured base URL with a path fragment (handling slashes).
`endpoints` keeps every route string in one place so screens never hardcode URLs.
`apiFetch(path, init)` does the same join **and** attaches the JWT (see below) — use
it for every authenticated call.

Reference: [Expo — Environment variables](https://docs.expo.dev/guides/environment-variables/)

## Authentication (JWT, persisted)

Sign-in is token-based and **survives app restarts** — the user stays logged in
until they explicitly sign out.

How it works:

1. **Sign in** — `POST /login` (or `/signup`) returns a JWT. The token is read
   from the response (`token`, `access_token`, `accessToken` or `jwt` field).
2. **Persist** — the JWT is saved to device storage:
   - **native (iOS/Android):** [`expo-secure-store`](https://docs.expo.dev/versions/v54.0.0/sdk/securestore/) (encrypted keychain/keystore)
   - **web:** `localStorage` (secure-store has no web support)

   The platform split lives in `lib/token-storage.ts` / `lib/token-storage.web.ts`
   (Metro picks the right file per platform automatically).
3. **Restore on boot** — `AuthProvider` (`contexts/auth.tsx`) reads the stored
   token on startup; if present the user goes straight to the app. A loading
   spinner is shown while restoring so the sign-in screen never flashes.
4. **Authorize requests** — `apiFetch` adds `Authorization: Bearer <token>` to
   every call automatically.
5. **Sign out** — clears the token from memory and storage; the route guard sends
   the user back to sign-in.

The backend must therefore:

- return a JWT in the login/signup response body, and
- accept that JWT via the `Authorization: Bearer <token>` header on `/todos` routes.

> 🔧 Dev backdoor: signing in with `test` / `test` skips the API and issues a fake
> `test-token`. Remove this (in `components/auth-screen.tsx`) before production.


- add offline support
- fix the API implementation
claude --resume 80bf821d-1c4b-4d96-b266-8f6abca2a1a4
