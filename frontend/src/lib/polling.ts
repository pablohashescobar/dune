import type { Submission } from '../api/types'

export const POLL_INTERVAL_MS = 2000
export const POLL_TIMEOUT_MS = 60000

/** Fields the worker would report back for a run. */
function resultSignature(s: Submission): string {
  return JSON.stringify([
    s.status,
    s.stdout,
    s.stderr,
    s.message,
    s.error,
    s.exec_duration,
    s.mem_usage,
    s.updated_at,
  ])
}

/**
 * True once any result field of a polled submission differs from the snapshot
 * taken when the run was queued. Nothing in the repository writes run results
 * back yet, so callers must also stop polling on a timeout.
 */
export function hasRunResult(before: Submission | null, now: Submission): boolean {
  if (!before) return false
  return resultSignature(before) !== resultSignature(now)
}
