// Minimal fetch wrapper for the Dune API.
//
// The backend has no CORS support and authenticates with an `auth` cookie, so
// every call uses a relative /api/... URL (proxied by Vite) and sends
// credentials. Every API path must end with a trailing slash or actix returns 404.

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type UnauthorizedHandler = () => void

let onUnauthorized: UnauthorizedHandler | null = null

/** Registers a callback invoked whenever the API answers 401 (treated as "logged out"). */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorized = handler
}

export function apiPath(path: string): string {
  const withLeading = path.startsWith('/') ? path : `/${path}`
  const withPrefix = withLeading.startsWith('/api/') ? withLeading : `/api${withLeading}`
  return withPrefix.endsWith('/') ? withPrefix : `${withPrefix}/`
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return undefined
  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

function errorMessage(body: unknown, res: Response): string {
  if (body && typeof body === 'object' && 'message' in body) {
    const message = (body as { message: unknown }).message
    if (typeof message === 'string' && message) return message
  }
  if (typeof body === 'string' && body) return body
  return res.statusText || `Request failed with status ${res.status}`
}

export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const init: RequestInit = {
    method,
    credentials: 'include',
    headers: { Accept: 'application/json' },
  }
  if (body !== undefined) {
    init.headers = { ...init.headers, 'Content-Type': 'application/json' }
    init.body = JSON.stringify(body)
  }

  const res = await fetch(apiPath(path), init)
  const data = await parseBody(res)

  if (!res.ok) {
    if (res.status === 401 && onUnauthorized) onUnauthorized()
    throw new ApiError(res.status, errorMessage(data, res))
  }
  return data as T
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
}
