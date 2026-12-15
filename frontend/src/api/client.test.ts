import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiPath, request, setUnauthorizedHandler } from './client'

function mockFetch(status: number, body: string) {
  const fn = vi.fn(
    async (_input: RequestInfo | URL, _init?: RequestInit) =>
      new Response(body || null, { status, headers: { 'Content-Type': 'application/json' } }),
  )
  vi.stubGlobal('fetch', fn)
  return fn
}

afterEach(() => {
  vi.unstubAllGlobals()
  setUnauthorizedHandler(null)
})

describe('apiPath', () => {
  it('prefixes /api and always ends with a trailing slash', () => {
    expect(apiPath('/benchmarks')).toBe('/api/benchmarks/')
    expect(apiPath('benchmarks/abc/')).toBe('/api/benchmarks/abc/')
    expect(apiPath('/api/login/')).toBe('/api/login/')
  })
})

describe('request', () => {
  it('sends same-origin JSON with credentials', async () => {
    const fetch = mockFetch(200, '{"id":"1"}')
    const data = await request<{ id: string }>('POST', '/login/', { email: '', username: 'a', password: 'b' })

    expect(data).toEqual({ id: '1' })
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe('/api/login/')
    expect(init?.credentials).toBe('include')
    expect(init?.method).toBe('POST')
    expect(init?.body).toBe('{"email":"","username":"a","password":"b"}')
    expect((init?.headers as Record<string, string>)['Content-Type']).toBe('application/json')
  })

  it('handles the null body returned by the run endpoint', async () => {
    mockFetch(200, 'null')
    await expect(request('POST', '/submissions/run/x/', {})).resolves.toBeNull()
  })

  it('throws ApiError with the backend message', async () => {
    mockFetch(409, '{"message":"duplicate key value violates unique constraint"}')
    const err = await request('POST', '/register/', {}).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect((err as ApiError).status).toBe(409)
    expect((err as ApiError).message).toBe('duplicate key value violates unique constraint')
  })

  it('treats 401 as logged out', async () => {
    mockFetch(401, '{"message":"Invalid Request"}')
    const onUnauthorized = vi.fn()
    setUnauthorizedHandler(onUnauthorized)
    await expect(request('GET', '/user/submissions/')).rejects.toThrow('Invalid Request')
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })
})
