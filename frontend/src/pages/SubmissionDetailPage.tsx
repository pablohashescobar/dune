import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { benchmarkApi, submissionApi } from '../api/endpoints'
import type { Benchmark, Submission } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { ErrorMessage } from '../components/ErrorMessage'
import { StatusBadge } from '../components/StatusBadge'
import { errorText, formatDate } from '../lib/format'
import { hasRunResult, POLL_INTERVAL_MS, POLL_TIMEOUT_MS } from '../lib/polling'
import { useLoad } from '../lib/useLoad'

type RunState = 'idle' | 'queueing' | 'polling' | 'finished' | 'timed-out'

export function SubmissionDetailPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()

  const load = useCallback(() => submissionApi.get(id), [id])
  const { data: submission, error, loading, setData } = useLoad(load)

  const benchmarkId = submission?.benchmark_id ?? null
  const loadBenchmark = useCallback(
    (): Promise<Benchmark | null> =>
      benchmarkId ? benchmarkApi.get(benchmarkId).catch(() => null) : Promise.resolve(null),
    [benchmarkId],
  )
  const benchmark = useLoad(loadBenchmark)

  // Set when the editor navigated here right after "Submit & run".
  const queuedFromEditor = (location.state as { runQueuedAt?: number } | null)?.runQueuedAt
  const [runState, setRunState] = useState<RunState>(queuedFromEditor ? 'polling' : 'idle')
  const [runError, setRunError] = useState<string | null>(null)
  const [pollStartedAt, setPollStartedAt] = useState<number | null>(queuedFromEditor ?? null)
  const baseline = useRef<Submission | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Remember the submission as it was when the run was queued.
  useEffect(() => {
    if (runState === 'polling' && submission && !baseline.current) baseline.current = submission
  }, [runState, submission])

  // Poll GET /submissions/{id}/ until something changes or we give up.
  useEffect(() => {
    if (runState !== 'polling' || pollStartedAt === null) return
    let cancelled = false
    const timer = window.setInterval(async () => {
      if (Date.now() - pollStartedAt > POLL_TIMEOUT_MS) {
        window.clearInterval(timer)
        if (!cancelled) setRunState('timed-out')
        return
      }
      try {
        const next = await submissionApi.get(id)
        if (cancelled) return
        setData(next)
        if (hasRunResult(baseline.current, next)) {
          window.clearInterval(timer)
          setRunState('finished')
        }
      } catch (err) {
        if (cancelled) return
        window.clearInterval(timer)
        setRunError(errorText(err))
        setRunState('idle')
      }
    }, POLL_INTERVAL_MS)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [runState, pollStartedAt, id, setData])

  async function handleRun() {
    if (!submission) return
    setRunError(null)
    setRunState('queueing')
    try {
      await submissionApi.run(submission.id)
      baseline.current = submission
      setPollStartedAt(Date.now())
      setRunState('polling')
    } catch (err) {
      setRunError(errorText(err))
      setRunState('idle')
    }
  }

  async function handleDelete() {
    if (!submission || !window.confirm('Delete this submission?')) return
    setDeleting(true)
    try {
      await submissionApi.remove(submission.id)
      navigate('/submissions', { replace: true })
    } catch (err) {
      setRunError(errorText(err))
      setDeleting(false)
    }
  }

  if (loading && !submission) return <p className="muted">Loading…</p>
  if (error || !submission) return <ErrorMessage error={error ?? 'Submission not found'} />

  const isOwner = !!user && submission.user_id === user.id
  const running = runState === 'queueing' || runState === 'polling'

  return (
    <section>
      <p>
        <Link to="/submissions">← My submissions</Link>
      </p>
      <div className="page-header">
        <h1>
          Submission <StatusBadge status={submission.status} />
        </h1>
        {isOwner && (
          <div className="actions">
            <button type="button" onClick={handleRun} disabled={running}>
              {runState === 'queueing' ? 'Queueing…' : runState === 'polling' ? 'Waiting for result…' : 'Run'}
            </button>
            <Link className="button secondary" to={`/submissions/${submission.id}/edit`}>
              Edit code
            </Link>
            <button type="button" className="danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      <ErrorMessage error={runError} />
      {runState === 'polling' && (
        <p className="notice">Run queued. Checking for results every {POLL_INTERVAL_MS / 1000}s…</p>
      )}
      {runState === 'timed-out' && (
        <p className="notice">
          The run was queued, but no result reached the API within {POLL_TIMEOUT_MS / 1000}s. The
          worker reports status on its own queue, which the backend does not record yet, so results may
          never appear here.
        </p>
      )}

      <dl className="details">
        <dt>Language</dt>
        <dd>{submission.language}</dd>
        <dt>Benchmark</dt>
        <dd>
          {submission.benchmark_id ? (
            <Link to={`/benchmarks/${submission.benchmark_id}`}>
              {benchmark.data?.title ?? submission.benchmark_id}
            </Link>
          ) : (
            '—'
          )}
        </dd>
        <dt>Created</dt>
        <dd>{formatDate(submission.created_at)}</dd>
        <dt>Updated</dt>
        <dd>{formatDate(submission.updated_at)}</dd>
        <dt>Execution time</dt>
        <dd>{submission.exec_duration}</dd>
        <dt>Memory usage</dt>
        <dd>{submission.mem_usage}</dd>
        <dt>Cyclomatic complexity</dt>
        <dd>
          {submission.cyclomatic_complexity}
          {benchmark.data && ` (max ${benchmark.data.max_cyclomatic_complex})`}
        </dd>
        <dt>Lint score</dt>
        <dd>{submission.lint_score ?? '—'}</dd>
        <dt>Quality score</dt>
        <dd>{submission.quality_score ?? '—'}</dd>
        {submission.message && (
          <>
            <dt>Message</dt>
            <dd>{submission.message}</dd>
          </>
        )}
      </dl>

      <h2>Code</h2>
      <pre className="code-block">{submission.code}</pre>

      <h2>Output</h2>
      <h3>stdout</h3>
      <pre className="output">{submission.stdout || <span className="muted">(empty)</span>}</pre>
      <h3>stderr</h3>
      <pre className="output">{submission.stderr || <span className="muted">(empty)</span>}</pre>
      {submission.error && (
        <>
          <h3>Error</h3>
          <pre className="output error">{submission.error}</pre>
        </>
      )}
    </section>
  )
}
