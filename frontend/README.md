### Dune Frontend

Web UI for Dune, built with Vite, React and TypeScript. It covers:

- register and log in
- benchmarks: list, detail, create, edit and delete
- a code editor that saves a submission and runs it
- my submissions, with their status and output

## Getting started

```sh
cd frontend
corepack yarn install
cp .env.example .env.local   # then point VITE_API_PROXY_TARGET at the backend
corepack yarn dev
```

Open the app at `http://localhost:5173`. Use `localhost`, not `127.0.0.1`, because the backend sets
its `auth` cookie for the domain in its `DOMAIN` env var (default `localhost`).

| Script                  | What it does                         |
| ----------------------- | ------------------------------------ |
| `corepack yarn dev`     | dev server with the `/api` proxy     |
| `corepack yarn build`   | `tsc -b && vite build` into `dist/`  |
| `corepack yarn lint`    | `oxlint`                             |
| `corepack yarn test`    | Vitest unit tests (`--run` for CI)   |
| `corepack yarn preview` | serves `dist/`, also with the proxy  |

## Talking to the backend

The Rust API sends no CORS headers and authenticates with a cookie, so the browser has to call it
same-origin. The app only uses relative `/api/...` URLs with `credentials: 'include'`, and the Vite
dev/preview server proxies `/api` to `VITE_API_PROXY_TARGET` (default `http://localhost:8080`; set it
to the backend's `HOST:PORT`). In production, serve `dist/` and `/api` from the same origin, for
example behind a reverse proxy.

Some things the backend does or doesn't do, and how the UI deals with them:

- Every API path needs a trailing slash, or actix returns 404. `src/api/client.ts` adds it.
- There is no "who am I" or logout endpoint. The user returned by `/login/` or `/register/` is kept in
  `localStorage`, and any 401 is treated as logged out. "Log out" only clears that local state; the
  cookie stays until it expires.
- Nothing stores run results yet. The worker publishes status to `jobs_status_ex`, but the backend
  never consumes it. After **Run**, the submission page polls `GET /api/submissions/{id}/` for up to
  60 s and then says that no result arrived.
- The set of languages isn't defined anywhere in the repository. The editor suggests a few and
  accepts any value.
