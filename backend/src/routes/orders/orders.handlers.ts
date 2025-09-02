import { eq } from 'drizzle-orm'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import db from '@/db'
import { orders } from '@/db/schema'
import { parseUniqueField } from '@/lib/error-parse-unique-field'
import type { AppRouteHandler, SqliteError } from '@/lib/types'
import type { CreateRoute, GetOneRoute, ListRoute, RemoveRoute, UpdateRoute } from './orders.routes'

export const list: AppRouteHandler<ListRoute> = async (c) => {
  try {
    const data = await db.select().from(orders).all()
    return c.json(
      {
        data,
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    console.error('Unexpected error during fetching orders:', error)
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
    const order = c.req.valid('json')
    const [insertedOrder] = await db.insert(orders).values(order).returning()
    return c.json(insertedOrder, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during creating order:', error)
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

    const order = await db.query.orders.findFirst({
      where: eq(orders.id, id),
    })

    if (!order) {
      return c.json(
        { message: MESSAGES.ORDER.NOT_FOUND, success: false },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(order, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during fetching order:', error)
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
    const order = c.req.valid('json')

    const orderList = await db.update(orders).set(order).where(eq(orders.id, id)).returning()

    if (orderList.length === 0) {
      return c.json(
        { message: MESSAGES.ORDER.NOT_FOUND, success: false },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(orderList[0], HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during updating order:', error)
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
    const { id } = c.req.valid('param')

    const result = await db.delete(orders).where(eq(orders.id, id))

    if (result.rowsAffected === 0) {
      return c.json(
        {
          message: MESSAGES.ORDER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(
      {
        message: MESSAGES.ORDER.DELETE_SUCCESS,
        success: true,
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    console.error('Unexpected error during removing order:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}
