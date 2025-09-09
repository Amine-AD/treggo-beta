import { and, asc, count, eq, like, type SQL } from 'drizzle-orm'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import db from '@/db'
import { categories, products } from '@/db/schema'
import { hasPermission } from '@/helper/has-permission'
import { parseUniqueField } from '@/lib/error-parse-unique-field'
import type { AppRouteHandler, SqliteError } from '@/lib/types'
import type {
  CreateRoute,
  GetOneRoute,
  ListRoute,
  RemoveRoute,
  UpdateRoute,
} from './products.routes'

export const list: AppRouteHandler<ListRoute> = async (c) => {
  try {
    const user = c.get('user')

    const { limit, offset, search } = c.req.valid('query')

    const canViewAll = hasPermission(user.permissions, PERMISSIONS.PRODUCTS.VIEW)
    const canViewOwn = hasPermission(user.permissions, PERMISSIONS.PRODUCTS.VIEW_OWN)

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
      conditions.push(eq(products.createdBy, user.id))
    }

    if (search) {
      const searchCondition = like(products.name, `%${search}%`)
      conditions.push(searchCondition)
    }

    // Single query using relational queries
    const productList = await db.query.products.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: asc(products.createdAt),
      limit,
      offset: (offset - 1) * limit,
    })

    // Get total count for pagination metadata
    const totalResult = await db
      .select({ count: count() })
      .from(products)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const total = Number(totalResult[0]?.count ?? 0)
    const totalPages = Math.ceil(total / limit)

    return c.json(
      {
        data: productList,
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
    console.error('Unexpected error during fetching products:', error)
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

    if (!hasPermission(user.permissions, PERMISSIONS.PRODUCTS.CREATE)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const product = c.req.valid('json')

    // Check if category exists
    const [category] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, product.categoryId))
      .limit(1)

    if (!category) {
      return c.json(
        {
          message: MESSAGES.CATEGORY.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    const [insertedProduct] = await db
      .insert(products)
      .values({ ...product, createdBy: user.id })
      .returning()

    return c.json(insertedProduct, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during creating product:', error)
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

    const canViewAll = hasPermission(user.permissions, PERMISSIONS.PRODUCTS.VIEW)
    const canViewOwn = hasPermission(user.permissions, PERMISSIONS.PRODUCTS.VIEW_OWN)

    if (!(canViewAll || canViewOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const conditions: SQL[] = [eq(products.id, id)]

    if (!canViewAll && canViewOwn) {
      conditions.push(eq(products.createdBy, user.id))
    }

    const product = await db.query.products.findFirst({
      where: and(...conditions),
    })

    if (!product) {
      return c.json(
        {
          message: MESSAGES.PRODUCT.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(product, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during fetching product:', error)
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

    const product = c.req.valid('json')

    const canUpdateAll = hasPermission(user.permissions, PERMISSIONS.PRODUCTS.UPDATE)
    const canUpdateOwn = hasPermission(user.permissions, PERMISSIONS.PRODUCTS.UPDATE_OWN)

    if (!(canUpdateAll || canUpdateOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    if (product.categoryId) {
      // Check if category exists
      const [category] = await db
        .select()
        .from(categories)
        .where(eq(categories.id, product.categoryId))
        .limit(1)

      if (!category) {
        return c.json(
          {
            message: MESSAGES.CATEGORY.NOT_FOUND,
            success: false,
          },
          HttpStatusCodes.NOT_FOUND
        )
      }
    }

    const [existingProduct] = await db.select().from(products).where(eq(products.id, id))

    if (!existingProduct) {
      return c.json(
        {
          message: MESSAGES.PRODUCT.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    if (!canUpdateAll && canUpdateOwn && existingProduct.createdBy !== user.id) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [updatedProduct] = await db
      .update(products)
      .set({ ...product, createdBy: user.id })
      .where(eq(products.id, id))
      .returning()

    return c.json(updatedProduct, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during updating product:', error)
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

    const canRemoveAll = hasPermission(user.permissions, PERMISSIONS.PRODUCTS.DELETE)
    const canRemoveOwn = hasPermission(user.permissions, PERMISSIONS.PRODUCTS.DELETE_OWN)

    if (!(canRemoveAll || canRemoveOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [existingProduct] = await db.select().from(products).where(eq(products.id, id))

    if (!existingProduct) {
      return c.json(
        {
          message: MESSAGES.PRODUCT.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    if (!canRemoveAll && canRemoveOwn && existingProduct.createdBy !== user.id) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    await db.delete(products).where(eq(products.id, id))

    return c.json(
      {
        message: MESSAGES.PRODUCT.DELETE_SUCCESS,
        success: true,
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    console.error('Unexpected error during removing product:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}
