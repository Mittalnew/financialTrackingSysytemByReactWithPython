import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearSession, request, setTokens } from './api'

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('request 401 → refresh → retry', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      clear: () => store.clear(),
    })
    setTokens('old-access', 'refresh-token')
  })

  afterEach(() => {
    clearSession()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('refreshes tokens once and retries the original call', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(401, { detail: 'expired' }))
      .mockResolvedValueOnce(
        jsonResponse(200, { access_token: 'new-access', refresh_token: 'new-refresh' }),
      )
      .mockResolvedValueOnce(jsonResponse(200, [{ id: '1', title: 'Ok' }]))

    vi.stubGlobal('fetch', fetchMock)

    const data = await request<{ id: string; title: string }[]>('/transactions')

    expect(data).toEqual([{ id: '1', title: 'Ok' }])
    expect(fetchMock).toHaveBeenCalledTimes(3)

    const first = fetchMock.mock.calls[0]
    expect(String(first[0])).toContain('/transactions')
    expect(first[1].headers.Authorization).toBe('Bearer old-access')

    const refreshCall = fetchMock.mock.calls[1]
    expect(String(refreshCall[0])).toContain('/auth/refresh')
    expect(JSON.parse(refreshCall[1].body)).toEqual({ refresh_token: 'refresh-token' })

    const retry = fetchMock.mock.calls[2]
    expect(String(retry[0])).toContain('/transactions')
    expect(retry[1].headers.Authorization).toBe('Bearer new-access')
  })

  it('clears the session when refresh fails', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(401, { detail: 'expired' }))
      .mockResolvedValueOnce(jsonResponse(401, { detail: 'bad refresh' }))

    vi.stubGlobal('fetch', fetchMock)

    await expect(request('/transactions')).rejects.toThrow('Session expired. Please sign in again.')
    expect(localStorage.getItem('fintrack-token')).toBeNull()
    expect(localStorage.getItem('fintrack-refresh')).toBeNull()
  })
})
