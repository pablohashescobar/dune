import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { benchmarkApi, submissionApi } from '../api/endpoints'
import type { Submission } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { ErrorMessage } from '../components/ErrorMessage'
import { StatusBadge } from '../components/StatusBadge'
import { errorText, formatDate } from '../lib/format'
import { useLoad } from '../lib/useLoad'

export function BenchmarkDetailPage() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const loadBenchmark = useCallback(() => benchmarkApi.get(id), [id])
  const { data: benchmark, error, loading } = useLoad(loadBenchmark)

  const userId = user?.id
  const loadMine = useCallback(
    async (): Promise<Submission[]> =>
      userId ? (await submissionApi.mine()).filter((s) => s.benchmark_id === id) : [],
    [id, userId],
  )
  const mine = useLoad(loadMine)

  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!benchmark || !window.confirm(`Delete benchmark "${benchmark.title}"?`)) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await benchmarkApi.remove(benchmark.id)
      navigate('/benchmarks', { replace: true })
    } catch (err) {
      setDeleteError(errorText(err))
      setDeleting(false)
    }
  }

  if (loading) return <p className="muted">Loading…</p>
  if (error || !benchmark) return <ErrorMessage error={error ?? 'Benchmark not found'} />

  const isCreator = !!user && benchmark.creator_id === user.id
  const mySubmissions = mine.data ?? []

  return (
    <section>
      <p>
        <Link to="/benchmarks">← Benchmarks</Link>
      </p>
      <div className="page-header">
        <h1>{benchmark.title}</h1>
        <div className="actions">
          <Link className="button" to={`/editor?benchmark=${benchmark.id}`}>
            Solve
          </Link>
          {isCreator && (
            <>
              <Link className="button secondary" to={`/benchmarks/${benchmark.id}/edit`}>
                Edit
              </Link>
              <button type="button" className="danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </>
          )}
        </div>
      </div>
      <ErrorMessage error={deleteError} />

      <dl className="details">
        <dt>Subject</dt>
        <dd className="pre">{benchmark.subject}</dd>
        <dt>Difficulty</dt>
        <dd>{benchmark.difficulty}</dd>
        <dt>Max cyclomatic complexity</dt>
        <dd>{benchmark.max_cyclomatic_complex}</dd>
        <dt>Repository</dt>
        <dd>
          {benchmark.git_url ? (
            <a href={benchmark.git_url} target="_blank" rel="noreferrer noopener">
              {benchmark.git_url}
            </a>
          ) : (
            '—'
          )}
        </dd>
        <dt>Created</dt>
        <dd>{formatDate(benchmark.created_at)}</dd>
        <dt>Updated</dt>
        <dd>{formatDate(benchmark.updated_at)}</dd>
      </dl>

      {user && (
        <>
          <h2>My submissions for this benchmark</h2>
          <ErrorMessage error={mine.error} />
          {mine.loading && <p className="muted">Loading…</p>}
          {!mine.loading && !mine.error && mySubmissions.length === 0 && (
            <p className="muted">None yet.</p>
          )}
          {mySubmissions.length > 0 && (
            <ul className="list">
              {mySubmissions.map((s) => (
                <li key={s.id}>
                  <Link to={`/submissions/${s.id}`}>
                    {s.language} · {formatDate(s.created_at)}
                  </Link>{' '}
                  <StatusBadge status={s.status} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
