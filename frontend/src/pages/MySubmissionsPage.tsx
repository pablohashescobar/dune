import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { benchmarkApi, submissionApi } from '../api/endpoints'
import type { Benchmark } from '../api/types'
import { ErrorMessage } from '../components/ErrorMessage'
import { StatusBadge } from '../components/StatusBadge'
import { errorText, formatDate, parseServerDate } from '../lib/format'
import { useLoad } from '../lib/useLoad'

export function MySubmissionsPage() {
  const loadMine = useCallback(() => submissionApi.mine(), [])
  const { data, error, loading, setData } = useLoad(loadMine)

  // Benchmark titles are only decoration, so a failure here is ignored.
  const loadBenchmarks = useCallback(() => benchmarkApi.list().catch(() => [] as Benchmark[]), [])
  const benchmarks = useLoad(loadBenchmarks)
  const titles = useMemo(
    () => new Map((benchmarks.data ?? []).map((b) => [b.id, b.title])),
    [benchmarks.data],
  )

  const [actionError, setActionError] = useState<string | null>(null)

  const submissions = useMemo(
    () =>
      [...(data ?? [])].sort(
        (a, b) =>
          (parseServerDate(b.created_at)?.getTime() ?? 0) -
          (parseServerDate(a.created_at)?.getTime() ?? 0),
      ),
    [data],
  )

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this submission?')) return
    setActionError(null)
    try {
      await submissionApi.remove(id)
      setData((data ?? []).filter((s) => s.id !== id))
    } catch (err) {
      setActionError(errorText(err))
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>My submissions</h1>
        <Link className="button" to="/editor">
          New submission
        </Link>
      </div>
      <ErrorMessage error={error ?? actionError} />
      {loading && <p className="muted">Loading…</p>}
      {!loading && !error && submissions.length === 0 && (
        <p className="muted">
          No submissions yet. <Link to="/editor">Write some code</Link>.
        </p>
      )}
      {submissions.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Created</th>
              <th>Language</th>
              <th>Benchmark</th>
              <th>Status</th>
              <th>Duration</th>
              <th>Memory</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {submissions.map((s) => (
              <tr key={s.id}>
                <td>
                  <Link to={`/submissions/${s.id}`}>{formatDate(s.created_at)}</Link>
                </td>
                <td>{s.language}</td>
                <td>
                  {s.benchmark_id ? (
                    <Link to={`/benchmarks/${s.benchmark_id}`}>
                      {titles.get(s.benchmark_id) ?? 'benchmark'}
                    </Link>
                  ) : (
                    '—'
                  )}
                </td>
                <td>
                  <StatusBadge status={s.status} />
                </td>
                <td>{s.exec_duration}</td>
                <td>{s.mem_usage}</td>
                <td>
                  <button type="button" className="link danger" onClick={() => handleDelete(s.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
