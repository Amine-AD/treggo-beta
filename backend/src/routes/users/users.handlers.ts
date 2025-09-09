import bcrypt from 'bcrypt'
import { and, asc, count, eq, like, ne, type SQL } from 'drizzle-orm'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import {
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSIONS,
  USER_ROLES,
  type UserRole,
} from '@/constants/permissions'
import db from '@/db'
import { users } from '@/db/schema'
import { hasPermission } from '@/helper/has-permission'
import { parseUniqueField } from '@/lib/error-parse-unique-field'
import type { AppRouteHandler, SqliteError } from '@/lib/types'
import type {
  CreateRoute,
  GetOneRoute,
  ListRoute,
  RemoveRoute,
  UpdatePermissionsRoute,
  UpdateRoleRoute,
  UpdateRoute,
} from './users.routes'

export const list: AppRouteHandler<ListRoute> = async (c) => {
  try {
    const user = c.get('user')

    const { limit, offset, search } = c.req.valid('query')

    const canViewAll = hasPermission(user.permissions, PERMISSIONS.USERS.VIEW)
    const canViewOwn = hasPermission(user.permissions, PERMISSIONS.USERS.VIEW_OWN)

    if (!(canViewAll || canViewOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const conditions: SQL[] = [ne(users.role, USER_ROLES.ORG_OWNER)]

    if (!canViewAll && canViewOwn) {
      conditions.push(eq(users.createdBy, user.id))
    }

    if (search) {
      const searchCondition = like(users.name, `%${search}%`)
      conditions.push(searchCondition)
    }

    // Single query using relational queries
    const userList = await db.query.users.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: asc(users.createdAt),
      limit,
      offset: (offset - 1) * limit,
    })

    // Get total count for pagination metadata
    const totalResult = await db
      .select({ count: count() })
      .from(users)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const total = Number(totalResult[0]?.count ?? 0)
    const totalPages = Math.ceil(total / limit)

    return c.json(
      {
        data: userList,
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
    console.error('Unexpected error during fetching users:', error)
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

    const data = c.req.valid('json')

    // Can not create super user
    if (data.role === USER_ROLES.ORG_OWNER) {
      return c.json(
        {
          message: MESSAGES.USER.ORG_OWNER_ALREADY_EXISTS,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    if (!hasPermission(user.permissions, PERMISSIONS.USERS.CREATE)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('12345678', 10)

    // Get default permissions for role
    const permissions = DEFAULT_ROLE_PERMISSIONS[data.role]

    // Create user
    const [createdUser] = await db
      .insert(users)
      .values({
        ...data,
        password: hashedPassword,
        permissions,
        createdBy: user.id,
      })
      .returning()

    return c.json(createdUser, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during creating user:', error)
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

    const canViewAll = hasPermission(user.permissions, PERMISSIONS.USERS.VIEW)
    const canViewOwn = hasPermission(user.permissions, PERMISSIONS.USERS.VIEW_OWN)

    if (!(canViewAll || canViewOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const conditions: SQL[] = [eq(users.id, id)]

    if (!canViewAll && canViewOwn) {
      conditions.push(eq(users.createdBy, user.id))
    }

    const [existingUser] = await db.select().from(users).where(eq(users.id, id))

    if (!existingUser) {
      return c.json(
        {
          message: MESSAGES.USER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(existingUser, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during fetching user:', error)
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

    const data = c.req.valid('json')

    const { id } = c.req.valid('param')

    const canUpdateAll = hasPermission(user.permissions, PERMISSIONS.USERS.UPDATE)
    const canUpdateOwn = hasPermission(user.permissions, PERMISSIONS.USERS.UPDATE_OWN)

    if (!(canUpdateAll || canUpdateOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [existingUser] = await db.select().from(users).where(eq(users.id, id))

    if (!existingUser) {
      return c.json(
        {
          message: MESSAGES.USER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    if (!canUpdateAll && canUpdateOwn && existingUser.createdBy !== user.id) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [updatedUser] = await db
      .update(users)
      .set({ ...data, createdBy: user.id })
      .where(eq(users.id, id))
      .returning()

    return c.json(updatedUser, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during updating user:', error)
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

export const updateRole: AppRouteHandler<UpdateRoleRoute> = async (c) => {
  try {
    const { id } = c.req.valid('param')
    const user = c.req.valid('json') as { role: UserRole }

    // Get default permissions for role
    const permissions = DEFAULT_ROLE_PERMISSIONS[user.role]

    const userList = await db
      .update(users)
      .set({ role: user.role, permissions })
      .where(eq(users.id, id))
      .returning()

    if (userList.length === 0) {
      return c.json(
        {
          message: MESSAGES.USER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(userList[0], HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during updating user:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

export const updatePermissions: AppRouteHandler<UpdatePermissionsRoute> = async (c) => {
  try {
    const { id } = c.req.valid('param')
    const user = c.req.valid('json')

    const userList = await db
      .update(users)
      .set({ permissions: user.permissions })
      .where(eq(users.id, id))
      .returning()

    if (userList.length === 0) {
      return c.json(
        {
          message: MESSAGES.USER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(userList[0], HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during updating user:', error)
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

    const canDeleteAll = hasPermission(user.permissions, PERMISSIONS.USERS.DELETE)
    const canDeleteOwn = hasPermission(user.permissions, PERMISSIONS.USERS.DELETE_OWN)

    if (!(canDeleteAll || canDeleteOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [existingUser] = await db.select().from(users).where(eq(users.id, id))

    if (!existingUser) {
      return c.json(
        {
          message: MESSAGES.USER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    if (!canDeleteAll && canDeleteOwn && existingUser.createdBy !== user.id) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    await db.delete(users).where(eq(users.id, id))

    return c.json(
      {
        message: MESSAGES.USER.DELETE_SUCCESS,
        success: true,
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    console.error('Unexpected error during removing user:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}
