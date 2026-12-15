import { api } from './client'
import type {
  AuthUser,
  Benchmark,
  BenchmarkInput,
  LoginInput,
  RegisterInput,
  Submission,
  SubmissionInput,
} from './types'

export const authApi = {
  register: (input: RegisterInput) => api.post<AuthUser>('/register/', input),
  login: (input: LoginInput) => api.post<AuthUser>('/login/', input),
}

export const benchmarkApi = {
  list: () => api.get<Benchmark[]>('/benchmarks/'),
  get: (id: string) => api.get<Benchmark>(`/benchmarks/${id}/`),
  create: (input: BenchmarkInput) => api.post<Benchmark>('/benchmarks/', input),
  update: (id: string, input: BenchmarkInput) => api.put<Benchmark>(`/benchmarks/${id}/`, input),
  remove: (id: string) => api.delete<{ deleted: number }>(`/benchmarks/${id}/`),
}

export const submissionApi = {
  list: () => api.get<Submission[]>('/submissions/'),
  mine: () => api.get<Submission[]>('/user/submissions/'),
  get: (id: string) => api.get<Submission>(`/submissions/${id}/`),
  create: (input: SubmissionInput) => api.post<Submission>('/submissions/', input),
  update: (id: string, input: SubmissionInput) => api.put<Submission>(`/submissions/${id}/`, input),
  remove: (id: string) => api.delete<{ deleted: number }>(`/submissions/${id}/`),
  /** Queues the submission on RabbitMQ. Nothing in the backend records the result yet. */
  run: (id: string) => api.post<unknown>(`/submissions/run/${id}/`),
}

/** Builds a full SubmissionInput: the backend requires every non-optional field. */
export function toSubmissionInput(
  fields: Pick<SubmissionInput, 'language' | 'code'> & Partial<SubmissionInput>,
): SubmissionInput {
  return {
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
    ...fields,
  }
}
