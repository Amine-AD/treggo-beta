import { eq } from 'drizzle-orm'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import db from '@/db'
import { customers } from '@/db/schema'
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
    const data = await db.select().from(customers).all()
    return c.json(
      {
        data,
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
    const customer = c.req.valid('json')

    const [insertedCustomer] = await db.insert(customers).values(customer).returning()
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
    const { id } = c.req.valid('param')

    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, id),
    })

    if (!customer) {
      return c.json(
        {
          message: MESSAGES.COMMON.SERVER_ERROR,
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
    const { id } = c.req.valid('param')
    const customer = c.req.valid('json')

    const customerList = await db
      .update(customers)
      .set(customer)
      .where(eq(customers.id, id))
      .returning()

    if (customerList.length === 0) {
      return c.json(
        {
          message: MESSAGES.CUSTOMER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json(customerList[0], HttpStatusCodes.OK)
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
    const { id } = c.req.valid('param')

    const result = await db.delete(customers).where(eq(customers.id, id))

    if (result.rowsAffected === 0) {
      return c.json(
        {
          message: MESSAGES.CUSTOMER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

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
