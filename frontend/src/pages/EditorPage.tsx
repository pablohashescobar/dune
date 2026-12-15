import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { benchmarkApi, submissionApi, toSubmissionInput } from '../api/endpoints'
import type { Benchmark } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { CodeEditor } from '../components/CodeEditor'
import { ErrorMessage } from '../components/ErrorMessage'
import { errorText } from '../lib/format'
import { DEFAULT_LANGUAGE, LANGUAGE_SUGGESTIONS, STARTER_CODE } from '../lib/languages'
import { useLoad } from '../lib/useLoad'

/** New submission (/editor?benchmark=…) or edit an existing one (/submissions/:id/edit). */
export function EditorPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const loadBenchmarks = useCallback(() => benchmarkApi.list(), [])
  const benchmarks = useLoad<Benchmark[]>(loadBenchmarks)

  const [language, setLanguage] = useState(DEFAULT_LANGUAGE)
  const [code, setCode] = useState(STARTER_CODE[DEFAULT_LANGUAGE] ?? '')
  const [benchmarkId, setBenchmarkId] = useState(searchParams.get('benchmark') ?? '')
  const [loading, setLoading] = useState(!!id)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'save' | 'run' | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    submissionApi.get(id).then(
      (s) => {
        if (cancelled) return
        if (user && s.user_id !== user.id) {
          setError('You can only edit your own submissions.')
        }
        setLanguage(s.language)
        setCode(s.code)
        setBenchmarkId(s.benchmark_id ?? '')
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
  }, [id, user])

  function changeLanguage(next: string) {
    // Swap the starter snippet only while the code is still an untouched starter.
    const untouched = Object.values(STARTER_CODE).includes(code) || code.trim() === ''
    setLanguage(next)
    if (untouched && STARTER_CODE[next]) setCode(STARTER_CODE[next])
  }

  async function save(run: boolean) {
    if (!user) {
      navigate('/login', { state: { from: id ? `/submissions/${id}/edit` : '/editor' } })
      return
    }
    setError(null)
    setBusy(run ? 'run' : 'save')
    try {
      // Saving new code invalidates any earlier results, so they are reset.
      const input = toSubmissionInput({
        language: language.trim(),
        code,
        benchmark_id: benchmarkId || null,
      })
      const saved = id ? await submissionApi.update(id, input) : await submissionApi.create(input)
      if (run) await submissionApi.run(saved.id)
      navigate(`/submissions/${saved.id}`, { state: run ? { runQueuedAt: Date.now() } : undefined })
    } catch (err) {
      setError(errorText(err))
      setBusy(null)
    }
  }

  if (loading) return <p className="muted">Loading…</p>

  const selectedBenchmark = benchmarks.data?.find((b) => b.id === benchmarkId)

  return (
    <section className="editor-page">
      <div className="page-header">
        <h1>{id ? 'Edit submission' : 'Code editor'}</h1>
        {id && <Link to={`/submissions/${id}`}>← Back to submission</Link>}
      </div>

      <div className="toolbar">
        <label>
          Language
          <input
            list="language-suggestions"
            value={language}
            onChange={(e) => changeLanguage(e.target.value)}
            required
          />
          <datalist id="language-suggestions">
            {LANGUAGE_SUGGESTIONS.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
        </label>
        <label>
          Benchmark
          <select value={benchmarkId} onChange={(e) => setBenchmarkId(e.target.value)}>
            <option value="">— none —</option>
            {(benchmarks.data ?? []).map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      {selectedBenchmark && (
        <details className="benchmark-brief" open>
          <summary>
            {selectedBenchmark.title} · {selectedBenchmark.difficulty} · max complexity{' '}
            {selectedBenchmark.max_cyclomatic_complex}
          </summary>
          <p className="pre">{selectedBenchmark.subject}</p>
        </details>
      )}
      <ErrorMessage error={benchmarks.error && `Could not load benchmarks: ${benchmarks.error}`} />

      <CodeEditor value={code} onChange={setCode} />

      <ErrorMessage error={error} />
      <div className="actions">
        <button
          type="button"
          className="secondary"
          disabled={busy !== null || !language.trim() || !code.trim()}
          onClick={() => save(false)}
        >
          {busy === 'save' ? 'Saving…' : 'Save'}
        </button>
        <button
          type="button"
          disabled={busy !== null || !language.trim() || !code.trim()}
          onClick={() => save(true)}
        >
          {busy === 'run' ? 'Submitting…' : 'Submit & run'}
        </button>
        {!user && (
          <span className="muted">
            <Link to="/login" state={{ from: '/editor' }}>
              Log in
            </Link>{' '}
            to save and run code.
          </span>
        )}
      </div>
    </section>
  )
}
