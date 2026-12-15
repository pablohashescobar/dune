import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { benchmarkApi } from '../api/endpoints'
import type { BenchmarkInput } from '../api/types'
import { ErrorMessage } from '../components/ErrorMessage'
import { errorText } from '../lib/format'

const DIFFICULTIES = ['easy', 'medium', 'hard']

const EMPTY: BenchmarkInput = {
  title: '',
  subject: '',
  difficulty: 'easy',
  git_url: null,
  max_cyclomatic_complex: 10,
}

/** Create (/benchmarks/new) or edit (/benchmarks/:id/edit) a benchmark. */
export function BenchmarkFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [form, setForm] = useState<BenchmarkInput>(EMPTY)
  const [loading, setLoading] = useState(isEdit)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    benchmarkApi.get(id).then(
      (b) => {
        if (cancelled) return
        setForm({
          title: b.title,
          subject: b.subject,
          difficulty: b.difficulty,
          git_url: b.git_url,
          max_cyclomatic_complex: b.max_cyclomatic_complex,
        })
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
  }, [id])

  function set<K extends keyof BenchmarkInput>(key: K, value: BenchmarkInput[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    const input: BenchmarkInput = {
      ...form,
      title: form.title.trim(),
      git_url: form.git_url?.trim() ? form.git_url.trim() : null,
    }
    try {
      const saved = id ? await benchmarkApi.update(id, input) : await benchmarkApi.create(input)
      navigate(`/benchmarks/${saved.id}`, { replace: true })
    } catch (err) {
      setError(errorText(err))
      setSaving(false)
    }
  }

  if (loading) return <p className="muted">Loading…</p>

  const difficulties = DIFFICULTIES.includes(form.difficulty)
    ? DIFFICULTIES
    : [...DIFFICULTIES, form.difficulty]

  return (
    <section className="narrow">
      <p>
        <Link to={id ? `/benchmarks/${id}` : '/benchmarks'}>← Back</Link>
      </p>
      <h1>{isEdit ? 'Edit benchmark' : 'New benchmark'}</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Title
          <input value={form.title} onChange={(e) => set('title', e.target.value)} required />
        </label>
        <label>
          Subject
          <textarea
            rows={8}
            value={form.subject}
            onChange={(e) => set('subject', e.target.value)}
            required
          />
        </label>
        <label>
          Difficulty
          <select value={form.difficulty} onChange={(e) => set('difficulty', e.target.value)}>
            {difficulties.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label>
          Max cyclomatic complexity
          <input
            type="number"
            min={0}
            step={1}
            value={form.max_cyclomatic_complex}
            onChange={(e) => set('max_cyclomatic_complex', Math.trunc(Number(e.target.value) || 0))}
            required
          />
        </label>
        <label>
          Git URL <span className="muted">(optional)</span>
          <input
            type="url"
            value={form.git_url ?? ''}
            onChange={(e) => set('git_url', e.target.value)}
            placeholder="https://github.com/…"
          />
        </label>
        <ErrorMessage error={error} />
        <button type="submit" disabled={saving}>
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create benchmark'}
        </button>
      </form>
    </section>
  )
}
