import { useEffect, useState } from 'react'
import { errorText } from './format'

export interface LoadState<T> {
  data: T | null
  error: string | null
  loading: boolean
  /** Replaces the loaded data locally (e.g. after a save or a poll). */
  setData: (data: T | null) => void
  reload: () => void
}

/**
 * Runs `loader` on mount and whenever it changes. Wrap the loader in
 * useCallback so it only changes when its inputs do.
 */
export function useLoad<T>(loader: () => Promise<T>): LoadState<T> {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    loader().then(
      (result) => {
        if (cancelled) return
        setData(result)
        setLoading(false)
      },
      (err: unknown) => {
        if (cancelled) return
        setError(errorText(err))
        setLoading(false)
      },
    )
    return () => {
      cancelled = true
    }
  }, [loader, nonce])

  return { data, error, loading, setData, reload: () => setNonce((n) => n + 1) }
}
