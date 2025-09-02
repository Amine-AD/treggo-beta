import { count, type SQL } from 'drizzle-orm'
import type { LibSQLDatabase } from 'drizzle-orm/libsql'
import type { SQLiteColumn, SQLiteSelect, SQLiteTable } from 'drizzle-orm/sqlite-core'

// Flexible type for SQLite select queries
type AnySQLiteSelect = SQLiteSelect<any, any, any, any>

// Basic pagination (query builder only)
function withPagination<T extends AnySQLiteSelect>(
  qb: T,
  orderByColumn: SQLiteColumn | SQL,
  page = 1,
  pageSize = 10
) {
  return qb
    .orderBy(orderByColumn)
    .limit(pageSize)
    .offset((page - 1) * pageSize)
}

interface PaginationOptions {
  page?: number
  pageSize?: number
  maxPageSize?: number
}

type InferSelectResult<T> = T extends { execute(): Promise<infer U> }
  ? U extends Array<infer R>
    ? R
    : never
  : never

interface PaginationResult<T> {
  data: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  }
}

async function withPaginationAndMeta<
  T extends AnySQLiteSelect,
  TTable extends SQLiteTable,
  TSchema extends Record<string, unknown> = Record<string, never>,
  TResult = InferSelectResult<T>,
>(
  db: LibSQLDatabase<TSchema>,
  qb: T,
  table: TTable,
  orderByColumn: SQLiteColumn | SQL,
  options: PaginationOptions = {}
): Promise<PaginationResult<TResult>> {
  const { page = 1, pageSize = 10, maxPageSize = 100 } = options

  const validPage = Math.max(1, page)
  const validPageSize = Math.min(Math.max(1, pageSize), maxPageSize)

  const [totalResult, data] = await Promise.all([
    db.select({ count: count() }).from(table),
    withPagination(qb, orderByColumn, validPage, validPageSize).execute(),
  ])

  const total = Number(totalResult[0]?.count ?? 0)
  const totalPages = Math.ceil(total / validPageSize)

  return {
    data: data as TResult[],
    pagination: {
      page: validPage,
      pageSize: validPageSize,
      total,
      totalPages,
      hasNextPage: validPage < totalPages,
      hasPreviousPage: validPage > 1,
    },
  }
}

export { withPagination, withPaginationAndMeta }
