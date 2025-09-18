import { and, asc, count, eq, inArray, like, type SQL, sql } from 'drizzle-orm'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import db from '@/db'
import { customers, orderItems, orders, products } from '@/db/schema'
import { hasPermission } from '@/helper/has-permission'
import { parseUniqueField } from '@/lib/error-parse-unique-field'
import type { AppRouteHandler, SqliteError } from '@/lib/types'
import type {
  CreateRoute,
  GetOneRoute,
  ListRoute,
  RemoveRoute,
  UpdateRoute,
  UpdateStateRoute,
} from './orders.routes'

export const list: AppRouteHandler<ListRoute> = async (c) => {
  try {
    const user = c.get('user')

    const { limit, offset, search } = c.req.valid('query')

    const canViewAll = hasPermission(user.permissions, PERMISSIONS.ORDERS.VIEW)
    const canViewOwn = hasPermission(user.permissions, PERMISSIONS.ORDERS.VIEW_OWN)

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
      conditions.push(eq(orders.createdBy, user.id))
    }

    if (search) {
      const searchCondition = like(orders.orderNumber, `%${search}%`)
      conditions.push(searchCondition)
    }

    // Single query using relational queries
    const ordersWithItems = await db.query.orders.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: {
        orderItems: true,
      },
      orderBy: asc(orders.createdAt),
      limit,
      offset: (offset - 1) * limit,
    })

    // Get total count for pagination metadata
    const totalResult = await db
      .select({ count: count() })
      .from(orders)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const total = Number(totalResult[0]?.count ?? 0)
    const totalPages = Math.ceil(total / limit)

    return c.json(
      {
        data: ordersWithItems,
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
    const user = c.get('user')

    if (!hasPermission(user.permissions, PERMISSIONS.ORDERS.CREATE)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const { orderItems: items, ...order } = c.req.valid('json')

    // Check for duplicate products in the same order
    const productIds = items.map((item) => item.productId)
    const uniqueProductIds = [...new Set(productIds)]

    if (productIds.length !== uniqueProductIds.length) {
      return c.json(
        {
          message: 'Duplicate products are not allowed in the same order',
          success: false,
        },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    // Check if customer id exists
    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, order.customerId),
    })

    if (!customer) {
      return c.json(
        {
          message: MESSAGES.CUSTOMER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    // Validate all products exist BEFORE starting transaction
    const productsIds = items.map((item) => item.productId)

    const existingProducts = await db.query.products.findMany({
      where: inArray(products.id, productsIds),
    })

    // Check for missing products
    const missingProductIds = uniqueProductIds.filter(
      (id) => !existingProducts.some((product) => product.id === id)
    )

    if (missingProductIds.length > 0) {
      return c.json(
        {
          message: `${MESSAGES.PRODUCT.NOT_FOUND}: ${missingProductIds.join(', ')}`,
          success: false,
        },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    // Stock validation
    const stockValidation = items.map((item) => {
      const product = existingProducts.find((p) => p.id === item.productId)
      return {
        productId: item.productId,
        requestedQty: item.quantity,
        availableQty: product?.quantityInStock || 0,
        isValid: (product?.quantityInStock || 0) >= item.quantity,
      }
    })

    const insufficientStock = stockValidation.filter((v) => !v.isValid)
    if (insufficientStock.length > 0) {
      return c.json(
        {
          message: 'Insufficient stock for some products',
          details: insufficientStock.map((s) => ({
            productId: s.productId,
            requested: s.requestedQty,
            available: s.availableQty,
          })),
          success: false,
        },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    // Create order and order items
    const result = await db.transaction(async (tx) => {
      const [insertedOrder] = await tx
        .insert(orders)
        .values({ ...order, createdBy: user.id })
        .returning()

      const orderItemsToInsert = items.map((item) => ({
        orderId: insertedOrder.id,
        productId: item.productId,
        quantity: item.quantity,
      }))

      const insertedOrderItems = await tx.insert(orderItems).values(orderItemsToInsert).returning()

      await Promise.all(
        items.map((item) =>
          tx
            .update(products)
            .set({
              quantityInStock: sql`${products.quantityInStock} - ${item.quantity}`,
            })
            .where(eq(products.id, item.productId))
        )
      )

      return { ...insertedOrder, orderItems: insertedOrderItems }
    })

    return c.json(result, HttpStatusCodes.OK)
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
    const user = c.get('user')

    const { id } = c.req.valid('param')

    const canViewAll = hasPermission(user.permissions, PERMISSIONS.ORDERS.VIEW)
    const canViewOwn = hasPermission(user.permissions, PERMISSIONS.ORDERS.VIEW_OWN)

    if (!(canViewAll || canViewOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const conditions: SQL[] = [eq(orders.id, id)]

    if (!canViewAll && canViewOwn) {
      conditions.push(eq(orders.createdBy, user.id))
    }

    const order = await db.query.orders.findFirst({
      where: and(...conditions),
      with: {
        orderItems: true,
      },
    })

    if (!order) {
      return c.json(
        {
          message: MESSAGES.ORDER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    return c.json({ ...order, items: order.orderItems }, HttpStatusCodes.OK)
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
    const user = c.get('user')

    const { id } = c.req.valid('param')

    const { orderItems: items, ...order } = c.req.valid('json')

    const canUpdateAll = hasPermission(user.permissions, PERMISSIONS.ORDERS.UPDATE)
    const canUpdateOwn = hasPermission(user.permissions, PERMISSIONS.ORDERS.UPDATE_OWN)

    if (!(canUpdateAll || canUpdateOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const existingOrder = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: {
        orderItems: true,
      },
    })

    if (!existingOrder) {
      return c.json(
        {
          message: MESSAGES.ORDER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    if (!canUpdateAll && canUpdateOwn && existingOrder.createdBy !== user.id) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    // Business rule: Prevent updates to delivered/canceled orders
    if (existingOrder.state === 'delivered' || existingOrder.state === 'canceled') {
      return c.json(
        {
          message: `Cannot modify orders that are ${existingOrder.state}`,
          success: false,
        },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    // Validate customer exists if customerId is being updated
    if (order.customerId && order.customerId !== existingOrder.customerId) {
      const customer = await db.query.customers.findFirst({
        where: eq(customers.id, order.customerId),
      })

      if (!customer) {
        return c.json(
          {
            message: MESSAGES.CUSTOMER.NOT_FOUND,
            success: false,
          },
          HttpStatusCodes.BAD_REQUEST
        )
      }
    }

    // Validate products if orderItems are being updated
    if (items !== undefined && items.length > 0) {
      // Check for duplicate products
      const productIds = items.map((item) => item.productId)
      const uniqueProductIds = [...new Set(productIds)]

      if (productIds.length !== uniqueProductIds.length) {
        return c.json(
          {
            message:
              'Duplicate products are not allowed. Please consolidate quantities for the same product.',
            success: false,
          },
          HttpStatusCodes.BAD_REQUEST
        )
      }

      // Validate all products exist
      const existingProducts = await db.query.products.findMany({
        where: inArray(products.id, uniqueProductIds),
      })

      const missingProductIds = uniqueProductIds.filter(
        (productId) => !existingProducts.some((product) => product.id === productId)
      )

      if (missingProductIds.length > 0) {
        return c.json(
          {
            message: MESSAGES.PRODUCT.NOT_FOUND,
            success: false,
          },
          HttpStatusCodes.BAD_REQUEST
        )
      }

      //Stock validation for new/updated items
      const currentItemsMap = new Map(
        existingOrder.orderItems.map((item) => [item.productId, item.quantity])
      )

      const stockValidation = items.map((item) => {
        const currentQty = currentItemsMap.get(item.productId) || 0
        const qtyDifference = item.quantity - currentQty
        const product = existingProducts.find((p) => p.id === item.productId)

        return {
          productId: item.productId,
          qtyDifference,
          availableStock: product?.quantityInStock || 0,
          isValid: qtyDifference <= 0 || (product?.quantityInStock || 0) >= qtyDifference,
        }
      })

      const insufficientStock = stockValidation.filter((v) => !v.isValid)

      if (insufficientStock.length > 0) {
        return c.json(
          {
            message: 'Insufficient stock for some products',
            details: insufficientStock.map((s) => ({
              productId: s.productId,
              additionalQtyNeeded: s.qtyDifference,
              available: s.availableStock,
            })),
            success: false,
          },
          HttpStatusCodes.BAD_REQUEST
        )
      }
    }

    const result = await db.transaction(async (tx) => {
      let updatedOrder = existingOrder

      // Update order fields if provided
      if (Object.keys(order).length > 0) {
        const [orderUpdated] = await tx
          .update(orders)
          .set({ ...order, createdBy: user.id })
          .where(eq(orders.id, id))
          .returning()

        updatedOrder = { ...updatedOrder, ...orderUpdated }
      }

      // Handle order items update if provided
      if (items !== undefined) {
        // Delete existing order items
        await tx.delete(orderItems).where(eq(orderItems.orderId, id))

        // Insert new order items
        const orderItemsToInsert = items.map((item) => ({
          orderId: updatedOrder.id,
          productId: item.productId,
          quantity: item.quantity,
        }))

        const updatedOrderItems = await tx.insert(orderItems).values(orderItemsToInsert).returning()

        // Create maps for easier lookup
        const currentItemsMap = new Map(
          existingOrder.orderItems.map((item) => [item.productId, item.quantity])
        )

        const newItemsMap = new Map(items.map((item) => [item.productId, item.quantity]))

        // Get all products that are affected (current + new)
        const allAffectedProductIds = new Set([...currentItemsMap.keys(), ...newItemsMap.keys()])

        // Calculate stock changes for all affected products
        // const stockUpdates = []

        // for (const productId of allAffectedProductIds) {
        //   const currentQty = currentItemsMap.get(productId) || 0
        //   const newQty = newItemsMap.get(productId) || 0
        //   const qtyDifference = newQty - currentQty

        //   if (qtyDifference !== 0) {
        //     // The stock should DECREASE when order quantity INCREASES
        //     // So we subtract the difference (which could be negative)
        //     const stockUpdate = tx
        //       .update(products)
        //       .set({
        //         quantityInStock: sql`${products.quantityInStock} - (${qtyDifference})`,
        //       })
        //       .where(eq(products.id, productId))

        //     stockUpdates.push(stockUpdate)
        //   }
        // }

        // if (stockUpdates.length > 0) {
        //   await Promise.all(stockUpdates)
        // }

        await Promise.all(
          Array.from(allAffectedProductIds).flatMap((productId) => {
            const currentQty = currentItemsMap.get(productId) ?? 0
            const newQty = newItemsMap.get(productId) ?? 0
            const qtyDifference = newQty - currentQty

            if (qtyDifference === 0) {
              return []
            }

            return [
              tx
                .update(products)
                .set({
                  quantityInStock: sql`${products.quantityInStock} - (${qtyDifference})`,
                })
                .where(eq(products.id, productId)),
            ]
          })
        )

        updatedOrder.orderItems = updatedOrderItems
      }

      // If items not provided, return with existing items
      return updatedOrder
    })

    return c.json(result, HttpStatusCodes.OK)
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

export const updateState: AppRouteHandler<UpdateStateRoute> = async (c) => {
  try {
    const user = c.get('user')

    const { id } = c.req.valid('param')

    const { state } = c.req.valid('json')

    const canUpdateState = hasPermission(user.permissions, PERMISSIONS.ORDERS.UPDATE_STATE)

    if (!canUpdateState) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const existingOrder = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: {
        orderItems: true,
      },
    })

    if (!existingOrder) {
      return c.json(
        {
          message: MESSAGES.ORDER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    const [updatedOrder] = await db
      .update(orders)
      .set({ state, deliveredAt: state === 'delivered' ? new Date() : null })
      .where(eq(orders.id, id))
      .returning()

    return c.json(updatedOrder, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during updating order:', error)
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

    const canDeleteAll = hasPermission(user.permissions, PERMISSIONS.ORDERS.DELETE)
    const canDeleteOwn = hasPermission(user.permissions, PERMISSIONS.ORDERS.DELETE_OWN)

    if (!(canDeleteAll || canDeleteOwn)) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const existingOrder = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: {
        orderItems: true,
      },
    })

    if (!existingOrder) {
      return c.json(
        {
          message: MESSAGES.ORDER.NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    if (!canDeleteAll && canDeleteOwn && existingOrder.createdBy !== user.id) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    // if (existingOrder.state === 'delivered') {
    //   return c.json(
    //     {
    //       message: 'Cannot delete delivered orders',
    //       success: false,
    //     },
    //     HttpStatusCodes.BAD_REQUEST
    //   )
    // }

    await db.transaction(async (tx) => {
      // Delete the order (this should cascade delete orderItems if you have CASCADE setup)
      await tx.delete(orders).where(eq(orders.id, id))

      // Restore stock for all order items
      if (existingOrder.orderItems && existingOrder.orderItems.length > 0) {
        // const stockUpdates: Promise<any>[] = []

        // for (const item of existingOrder.orderItems) {
        //   // Add back the quantity to product stock
        //   const stockUpdate = tx
        //     .update(products)
        //     .set({
        //       quantityInStock: sql`${products.quantityInStock} + ${item.quantity}`,
        //     })
        //     .where(eq(products.id, item.productId))

        //   stockUpdates.push(stockUpdate)
        // }

        // if (stockUpdates.length > 0) {
        //   await Promise.all(stockUpdates)
        // }

        await Promise.all(
          existingOrder.orderItems.map(async (item) => {
            await tx
              .update(products)
              .set({
                quantityInStock: sql`${products.quantityInStock} + ${item.quantity}`,
              })
              .where(eq(products.id, item.productId))
          })
        )
      }
    })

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
