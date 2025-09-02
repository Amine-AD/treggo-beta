import type { SqliteError } from '@/lib/types'

const UNIQUE_CONSTRAINT_REGEX = /UNIQUE constraint failed: ([\w.]+)/

export function parseUniqueField(error: unknown): string | null {
  if (typeof error !== 'object' || error === null) {
    return null
  }

  const err = error as SqliteError

  const message = err.cause?.message ?? err.message

  if (!message) {
    return null
  }

  const match = message.match(UNIQUE_CONSTRAINT_REGEX)

  if (!match) {
    return null
  }

  return match[1].split('.').pop() || null
}
