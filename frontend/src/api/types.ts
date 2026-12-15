// Shapes mirror backend/src/models/*.rs. UUIDs are strings and timestamps are
// chrono NaiveDateTime values (UTC, serialized without a timezone suffix).

export interface AuthUser {
  id: string
  email: string
  name: string
  username: string
}

export interface RegisterInput {
  email: string
  password: string
  name: string
  username: string
}

/** All three fields are required by the backend; send "" for the unused one of email/username. */
export interface LoginInput {
  email: string
  username: string
  password: string
}

export interface Benchmark {
  id: string
  title: string
  subject: string
  difficulty: string
  creator_id: string | null
  git_url: string | null
  max_cyclomatic_complex: number
  created_at: string
  updated_at: string | null
}

export interface BenchmarkInput {
  title: string
  subject: string
  difficulty: string
  git_url: string | null
  max_cyclomatic_complex: number
}

export interface Submission {
  id: string
  language: string
  code: string
  created_at: string
  updated_at: string | null
  user_id: string
  status: string
  benchmark_id: string | null
  stdout: string | null
  stderr: string | null
  exec_duration: number
  message: string | null
  error: string | null
  lint_score: number | null
  quality_score: number | null
  mem_usage: number
  code_hash: string | null
  cyclomatic_complexity: number
}

export interface SubmissionInput {
  language: string
  code: string
  status: string
  benchmark_id: string | null
  stdout: string | null
  stderr: string | null
  exec_duration: number
  message: string | null
  error: string | null
  lint_score: number | null
  quality_score: number | null
  mem_usage: number
  cyclomatic_complexity: number
}
