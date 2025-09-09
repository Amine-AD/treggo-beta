import { and, asc, count, eq, like, type SQL } from 'drizzle-orm'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import db from '@/db'
import { customers } from '@/db/schema'
import { hasPermission } from '@/helper/has-permission'
import { parseUniqueField } from '@/lib/error-parse-unique-field'
import type { AppRouteHandler, SqliteError } from '@/lib/types'
import type {
  CreateRoute,
  GetOneRoute,
  ListRoute,
  RemoveRoute,
  UpdateRoute,
} from './customers.routes'

export const list: AppRouteHandler<ListRoute> = async (c) => {
  try {
    const user = c.get('user')

    const { limit, offset, search } = c.req.valid('query')

    const canViewAll = hasPermission(user.permissions, PERMISSIONS.CUSTOMERS.VIEW)
    const canViewOwn = hasPermission(user.permissions, PERMISSIONS.CUSTOMERS.VIEW_OWN)

    if (!(canViewAll || canViewOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const conditions: SQL[] = []

    if (!canViewAll && canViewOwn) {
      conditions.push(eq(customers.createdBy, user.id))
    }

    if (search) {
      const searchCondition = like(customers.name, `%${search}%`)
      conditions.push(searchCondition)
    }

    // Single query using relational queries
    const customerList = await db.query.customers.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: asc(customers.createdAt),
      limit,
      offset: (offset - 1) * limit,
    })

    // Get total count for pagination metadata
    const totalResult = await db
      .select({ count: count() })
      .from(customers)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const total = Number(totalResult[0]?.count ?? 0)
    const totalPages = Math.ceil(total / limit)

    return c.json(
      {
        data: customerList,
        pagination: {
          page: offset,
          pageSize: limit,
          total,
          totalPages,
          hasNextPage: offset < totalPages,
          hasPreviousPage: offset > 1,
        },
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    console.error('Unexpected error during fetching customers:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

export const create: AppRouteHandler<CreateRoute> = async (c) => {
  try {
    const user = c.get('user')

    if (!hasPermission(user.permissions, PERMISSIONS.CUSTOMERS.CREATE)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const customer = c.req.valid('json')

    const [insertedCustomer] = await db
      .insert(customers)
      .values({ ...customer, createdBy: user.id })
      .returning()

    return c.json(insertedCustomer, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during creating customer:', error)
    const sqliteError = error as SqliteError
    if (
      sqliteError?.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
      sqliteError?.cause?.code === 'SQLITE_CONSTRAINT_UNIQUE'
    ) {
      const field = parseUniqueField(sqliteError)
      return c.json(
        {
          message: `${field ?? 'field'} already exists`,
          success: false,
        },
        HttpStatusCodes.CONFLICT
      )
    }
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

export const getOne: AppRouteHandler<GetOneRoute> = async (c) => {
  try {
    const user = c.get('user')

    const { id } = c.req.valid('param')

    const canViewAll = hasPermission(user.permissions, PERMISSIONS.CUSTOMERS.VIEW)
    const canViewOwn = hasPermission(user.permissions, PERMISSIONS.CUSTOMERS.VIEW_OWN)

    if (!(canViewAll || canViewOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const conditions: SQL[] = [eq(customers.id, id)]

    if (!canViewAll && canViewOwn) {
      conditions.push(eq(customers.createdBy, user.id))
    }

    const customer = await db.query.customers.findFirst({
      where: and(...conditions),
    })

    if (!customer) {
      return c.json(
        {
          message: MESSAGES.CUSTOMER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(customer, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during fetching customer:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

export const update: AppRouteHandler<UpdateRoute> = async (c) => {
  try {
    const user = c.get('user')

    const { id } = c.req.valid('param')

    const customer = c.req.valid('json')

    const canUpdateAll = hasPermission(user.permissions, PERMISSIONS.CUSTOMERS.UPDATE)
    const canUpdateOwn = hasPermission(user.permissions, PERMISSIONS.CUSTOMERS.UPDATE_OWN)

    if (!(canUpdateAll || canUpdateOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [existingCustomer] = await db.select().from(customers).where(eq(customers.id, id))

    if (!existingCustomer) {
      return c.json(
        {
          message: MESSAGES.CUSTOMER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    if (!canUpdateAll && canUpdateOwn && existingCustomer.createdBy !== user.id) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [updatedCustomer] = await db
      .update(customers)
      .set({ ...customer, createdBy: user.id })
      .where(eq(customers.id, id))
      .returning()

    return c.json(updatedCustomer, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during updating customer:', error)
    const sqliteError = error as SqliteError
    if (
      sqliteError?.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
      sqliteError?.cause?.code === 'SQLITE_CONSTRAINT_UNIQUE'
    ) {
      const field = parseUniqueField(sqliteError)
      return c.json(
        {
          message: `${field ?? 'field'} already exists`,
          success: false,
        },
        HttpStatusCodes.CONFLICT
      )
    }
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

export const remove: AppRouteHandler<RemoveRoute> = async (c) => {
  try {
    const user = c.get('user')

    const { id } = c.req.valid('param')

    const canDeleteAll = hasPermission(user.permissions, PERMISSIONS.CUSTOMERS.DELETE)
    const canDeleteOwn = hasPermission(user.permissions, PERMISSIONS.CUSTOMERS.DELETE_OWN)

    if (!(canDeleteAll || canDeleteOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [existingCustomer] = await db.select().from(customers).where(eq(customers.id, id))

    if (!existingCustomer) {
      return c.json(
        {
          message: MESSAGES.CUSTOMER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    if (!canDeleteAll && canDeleteOwn && existingCustomer.createdBy !== user.id) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    await db.delete(customers).where(eq(customers.id, id))

    return c.json(
      {
        message: MESSAGES.CUSTOMER.DELETE_SUCCESS,
        success: true,
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    console.error('Unexpected error during removing customer:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}
