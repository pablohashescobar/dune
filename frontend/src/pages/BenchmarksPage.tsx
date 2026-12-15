import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { benchmarkApi } from '../api/endpoints'
import { useAuth } from '../auth/useAuth'
import { ErrorMessage } from '../components/ErrorMessage'
import { formatDate, parseServerDate } from '../lib/format'
import { useLoad } from '../lib/useLoad'

export function BenchmarksPage() {
  const { user } = useAuth()
  const load = useCallback(() => benchmarkApi.list(), [])
  const { data, error, loading } = useLoad(load)
  const [query, setQuery] = useState('')

  const benchmarks = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (data ?? [])
      .filter(
        (b) =>
          !q ||
          b.title.toLowerCase().includes(q) ||
          b.subject.toLowerCase().includes(q) ||
          b.difficulty.toLowerCase().includes(q),
      )
      .sort(
        (a, b) =>
          (parseServerDate(b.created_at)?.getTime() ?? 0) -
          (parseServerDate(a.created_at)?.getTime() ?? 0),
      )
  }, [data, query])

  return (
    <section>
      <div className="page-header">
        <h1>Benchmarks</h1>
        {user && (
          <Link className="button" to="/benchmarks/new">
            New benchmark
          </Link>
        )}
      </div>

      <input
        className="search"
        type="search"
        placeholder="Filter by title, subject or difficulty"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <ErrorMessage error={error} />
      {loading && <p className="muted">Loading…</p>}
      {!loading && !error && benchmarks.length === 0 && (
        <p className="muted">{data?.length ? 'No benchmark matches the filter.' : 'No benchmarks yet.'}</p>
      )}

      {benchmarks.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Subject</th>
              <th>Difficulty</th>
              <th>Max complexity</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {benchmarks.map((b) => (
              <tr key={b.id}>
                <td>
                  <Link to={`/benchmarks/${b.id}`}>{b.title}</Link>
                </td>
                <td>{b.subject}</td>
                <td>{b.difficulty}</td>
                <td>{b.max_cyclomatic_complex}</td>
                <td>{formatDate(b.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
