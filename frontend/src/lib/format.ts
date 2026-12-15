/** Backend timestamps are UTC NaiveDateTime strings without a zone suffix. */
export function parseServerDate(value: string | null | undefined): Date | null {
  if (!value) return null
  const hasZone = /([zZ]|[+-]\d\d:?\d\d)$/.test(value)
  const date = new Date(hasZone ? value : `${value}Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value: string | null | undefined): string {
  const date = parseServerDate(value)
  return date ? date.toLocaleString() : '—'
}

export function errorText(err: unknown): string {
  if (err instanceof Error) return err.message
  return String(err)
}
