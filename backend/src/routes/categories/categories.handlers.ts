import { and, count, desc, eq, like, type SQL } from 'drizzle-orm'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import db from '@/db'
import { categories } from '@/db/schema'
import { hasPermission } from '@/helper/has-permission'
import { parseUniqueField } from '@/lib/error-parse-unique-field'
import type { AppRouteHandler, SqliteError } from '@/lib/types'
import type {
  CreateRoute,
  GetOneRoute,
  ListRoute,
  RemoveRoute,
  UpdateRoute,
} from './categories.routes'

export const list: AppRouteHandler<ListRoute> = async (c) => {
  try {
    const user = c.get('user')

    const { pageSize, page, search } = c.req.valid('query')

    const canViewAll = hasPermission(user.permissions, PERMISSIONS.CATEGORIES.VIEW)
    const canViewOwn = hasPermission(user.permissions, PERMISSIONS.CATEGORIES.VIEW_OWN)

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
      conditions.push(eq(categories.createdBy, user.id))
    }

    if (search) {
      const searchCondition = like(categories.name, `%${search}%`)
      conditions.push(searchCondition)
    }

    const isAll = pageSize === -1

    // Single query using relational queries
    const categoryList = await db.query.categories.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: desc(categories.createdAt),
      limit: isAll ? undefined : pageSize,
      offset: isAll ? undefined : (page - 1) * pageSize,
    })

    // Get total count for pagination metadata
    const totalResult = await db
      .select({ count: count() })
      .from(categories)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const total = Number(totalResult[0]?.count ?? 0)
    const totalPages = Math.ceil(total / pageSize)

    return c.json(
      {
        data: categoryList,
        pagination: {
          page,
          pageSize,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    console.error('Unexpected error during fetching categories:', error)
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

    if (!hasPermission(user.permissions, PERMISSIONS.CATEGORIES.CREATE)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const category = c.req.valid('json')

    const [insertedCategory] = await db
      .insert(categories)
      .values({ ...category, createdBy: user.id })
      .returning()

    return c.json(insertedCategory, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during creating category:', error)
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

    const canViewAll = hasPermission(user.permissions, PERMISSIONS.CATEGORIES.VIEW)
    const canViewOwn = hasPermission(user.permissions, PERMISSIONS.CATEGORIES.VIEW_OWN)

    if (!(canViewAll || canViewOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const conditions: SQL[] = [eq(categories.id, id)]

    if (!canViewAll && canViewOwn) {
      conditions.push(eq(categories.createdBy, user.id))
    }

    const category = await db.query.categories.findFirst({
      where: and(...conditions),
    })

    if (!category) {
      return c.json(
        {
          message: MESSAGES.CATEGORY.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(category, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during fetching category:', error)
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

    const category = c.req.valid('json')

    const canUpdateAll = hasPermission(user.permissions, PERMISSIONS.CATEGORIES.UPDATE)
    const canUpdateOwn = hasPermission(user.permissions, PERMISSIONS.CATEGORIES.UPDATE_OWN)

    if (!(canUpdateAll || canUpdateOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [existingCategory] = await db.select().from(categories).where(eq(categories.id, id))

    if (!existingCategory) {
      return c.json(
        {
          message: MESSAGES.CATEGORY.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    if (!canUpdateAll && canUpdateOwn && existingCategory.createdBy !== user.id) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [updatedCategory] = await db
      .update(categories)
      .set({ ...category, createdBy: user.id })
      .where(eq(categories.id, id))
      .returning()

    return c.json(updatedCategory, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during updating category:', error)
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

    const canDeleteAll = hasPermission(user.permissions, PERMISSIONS.CATEGORIES.DELETE)
    const canDeleteOwn = hasPermission(user.permissions, PERMISSIONS.CATEGORIES.DELETE_OWN)

    if (!(canDeleteAll || canDeleteOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [existingCategory] = await db.select().from(categories).where(eq(categories.id, id))

    if (!existingCategory) {
      return c.json(
        {
          message: MESSAGES.CATEGORY.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    if (!canDeleteAll && canDeleteOwn && existingCategory.createdBy !== user.id) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    await db.delete(categories).where(eq(categories.id, id))

    return c.json(
      {
        message: MESSAGES.CATEGORY.DELETE_SUCCESS,
        success: true,
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    console.error('Unexpected error during removing category:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}
