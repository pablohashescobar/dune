import { describe, expect, it } from 'vitest'
import { toSubmissionInput } from '../api/endpoints'
import type { Submission } from '../api/types'
import { parseServerDate } from './format'
import { hasRunResult } from './polling'

const base: Submission = {
  id: 's1',
  language: 'python',
  code: 'print(1)',
  created_at: '2024-01-01T10:00:00.123456',
  updated_at: '2024-01-01T10:00:00.123456',
  user_id: 'u1',
  status: 'created',
  benchmark_id: null,
  stdout: null,
  stderr: null,
  exec_duration: 0,
  message: null,
  error: null,
  lint_score: null,
  quality_score: null,
  mem_usage: 0,
  code_hash: null,
  cyclomatic_complexity: 0,
}

describe('parseServerDate', () => {
  it('reads zone-less timestamps as UTC', () => {
    expect(parseServerDate('2024-01-01T10:00:00')?.toISOString()).toBe('2024-01-01T10:00:00.000Z')
    expect(parseServerDate(null)).toBeNull()
    expect(parseServerDate('nope')).toBeNull()
  })
})

describe('hasRunResult', () => {
  it('is false while nothing changed and true once a result field changes', () => {
    expect(hasRunResult(base, { ...base })).toBe(false)
    expect(hasRunResult(base, { ...base, stdout: '1\n' })).toBe(true)
    expect(hasRunResult(base, { ...base, status: 'running' })).toBe(true)
    expect(hasRunResult(null, base)).toBe(false)
  })
})

describe('toSubmissionInput', () => {
  it('fills every field the backend requires', () => {
    expect(toSubmissionInput({ language: 'go', code: 'x' })).toEqual({
      language: 'go',
      code: 'x',
      status: 'created',
      benchmark_id: null,
      stdout: null,
      stderr: null,
      exec_duration: 0,
      message: null,
      error: null,
      lint_score: null,
      quality_score: null,
      mem_usage: 0,
      cyclomatic_complexity: 0,
    })
  })
})
