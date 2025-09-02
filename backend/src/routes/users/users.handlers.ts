import bcrypt from 'bcrypt'
import { and, eq, ne } from 'drizzle-orm'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import { DEFAULT_ROLE_PERMISSIONS } from '@/constants/permissions'
import db from '@/db'
import { users } from '@/db/schema'
import { USER_ROLES, type UserRole } from '@/db/schema/users'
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
    const data = await db
      .select()
      .from(users)
      .where(and(ne(users.role, USER_ROLES.ORG_OWNER)))
      .all()
    return c.json(
      {
        data,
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
    const { name, email, phoneNumber, createdBy } = c.req.valid('json')

    const role = c.req.valid('json').role as UserRole

    // Check if org owner already exists
    if (role === USER_ROLES.ORG_OWNER) {
      const [existingUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.role, USER_ROLES.ORG_OWNER))
        .limit(1)

      if (existingUser) {
        return c.json(
          {
            message: MESSAGES.USER.ORG_OWNER_ALREADY_EXISTS,
            success: false,
          },
          HttpStatusCodes.CONFLICT
        )
      }
    }

    // Check if createdBy is an org owner
    if (createdBy) {
      const [existingUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.id, createdBy), eq(users.role, USER_ROLES.ORG_OWNER)))
        .limit(1)

      if (!existingUser) {
        return c.json(
          {
            message: MESSAGES.USER.CREATED_BY_NOT_FOUND,
            success: false,
          },
          HttpStatusCodes.NOT_FOUND
        )
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('12345678', 10)

    // Get default permissions for role
    const permissions = DEFAULT_ROLE_PERMISSIONS[role]

    // Create user
    const [user] = await db
      .insert(users)
      .values({
        name,
        email,
        phoneNumber,
        password: hashedPassword,
        role,
        permissions,
        createdBy: role === USER_ROLES.ORG_OWNER ? null : createdBy,
        isOwner: role === USER_ROLES.ORG_OWNER,
      })
      .returning()

    return c.json(user, HttpStatusCodes.OK)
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
    const { id } = c.req.valid('param')

    const user = await db.query.users.findFirst({
      where: eq(users.id, id),
    })

    if (!user) {
      return c.json(
        {
          message: MESSAGES.USER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(user, HttpStatusCodes.OK)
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
    const { id } = c.req.valid('param')
    const user = c.req.valid('json')

    const userList = await db.update(users).set(user).where(eq(users.id, id)).returning()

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
    const { id } = c.req.valid('param')

    const result = await db.delete(users).where(eq(users.id, id))

    if (result.rowsAffected === 0) {
      return c.json(
        {
          message: MESSAGES.USER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }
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
