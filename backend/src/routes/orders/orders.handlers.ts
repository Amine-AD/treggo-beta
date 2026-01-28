import { and, count, desc, eq, gte, inArray, like, type SQL, sql } from 'drizzle-orm'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import db from '@/db'
import { customers, orderItems, orders, products } from '@/db/schema'
import { orderWithItemsAndCustomerSchema } from '@/db/schemas/order-schemas'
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

    const { pageSize, page, search } = c.req.valid('query')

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
    const ordersWithItemsAndCustomer = await db.query.orders.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: {
        orderItems: true,
        customer: true,
      },
      orderBy: desc(orders.createdAt),
      limit: pageSize,
      offset: (page - 1) * pageSize,
    })

    const validatedOrders = ordersWithItemsAndCustomer.map((order) =>
      orderWithItemsAndCustomerSchema.parse(order)
    )

    // Get total count for pagination metadata
    const totalResult = await db
      .select({ count: count() })
      .from(orders)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const total = Number(totalResult[0]?.count ?? 0)
    const totalPages = Math.ceil(total / pageSize)

    return c.json(
      {
        data: validatedOrders,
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
        customer: true,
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

    const validatedOrder = orderWithItemsAndCustomerSchema.parse(order)

    return c.json(validatedOrder, HttpStatusCodes.OK)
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

export const create: AppRouteHandler<CreateRoute> = async (c) => {
  try {
    const user = c.get('user')

    // 1. Permission Check
    if (!hasPermission(user.permissions, PERMISSIONS.ORDERS.CREATE)) {
      return c.json({ message: MESSAGES.AUTH.FORBIDDEN, success: false }, HttpStatusCodes.FORBIDDEN)
    }

    const { orderItems: rawItems, ...orderData } = c.req.valid('json')

    // 2. Merge Duplicate Products (Business logic: sum quantities instead of erroring)
    const mergedItemsMap = rawItems.reduce(
      (acc, item) => {
        if (acc[item.productId]) {
          acc[item.productId].quantity += item.quantity
        } else {
          acc[item.productId] = { ...item }
        }
        return acc
      },
      {} as Record<string, (typeof rawItems)[0]>
    )

    const items = Object.values(mergedItemsMap)
    const productIds = items.map((item) => item.productId)

    // 3. Customer Validation
    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, orderData.customerId),
    })

    if (!customer) {
      return c.json(
        { message: MESSAGES.CUSTOMER.NOT_FOUND, success: false },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    // 4. Product Existence & Initial Stock Check
    const existingProducts = await db.query.products.findMany({
      where: inArray(products.id, productIds),
    })

    if (existingProducts.length !== productIds.length) {
      const foundIds = existingProducts.map((p) => p.id)
      const missingIds = productIds.filter((id) => !foundIds.includes(id))
      return c.json(
        { message: `${MESSAGES.PRODUCT.NOT_FOUND}: ${missingIds.join(', ')}`, success: false },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    // 5. Pre-Transaction Stock Validation (UX check)
    const insufficientStock = items
      .map((item) => {
        const product = existingProducts.find((p) => p.id === item.productId)
        return {
          productId: item.productId,
          requestedQty: item.quantity,
          availableQty: product?.quantityInStock || 0,
        }
      })
      .filter((s) => s.requestedQty > s.availableQty)

    if (insufficientStock.length > 0) {
      return c.json(
        { message: 'Insufficient stock', details: insufficientStock, success: false },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    // 6. Transaction: Atomic Updates
    const result = await db.transaction(async (tx) => {
      // A. Insert Order
      const [insertedOrder] = await tx
        .insert(orders)
        .values({ ...orderData, createdBy: user.id })
        .returning()

      const orderWithCustomer = await tx.query.orders.findFirst({
        where: eq(orders.id, insertedOrder.id),
        with: {
          customer: true,
        },
      })

      if (!orderWithCustomer) {
        return c.json(
          {
            message: MESSAGES.COMMON.SERVER_ERROR,
            success: false,
          },
          HttpStatusCodes.INTERNAL_SERVER_ERROR
        )
      }

      // B. Prepare Order Items
      const orderItemsToInsert = items.map((item) => ({
        orderId: orderWithCustomer.id,
        productId: item.productId,
        quantity: item.quantity,
      }))

      const insertedOrderItems = await tx.insert(orderItems).values(orderItemsToInsert).returning()

      // C. Atomic Stock Decrement
      // We loop and update with a gte (Greater Than or Equal) check
      // This prevents race conditions if another order is placed at the exact same millisecond
      const updateResults = await Promise.all(
        items.map((item) =>
          tx
            .update(products)
            .set({
              quantityInStock: sql`${products.quantityInStock} - ${item.quantity}`,
            })
            .where(
              and(
                eq(products.id, item.productId),
                gte(products.quantityInStock, item.quantity) // The "Atomic Shield"
              )
            )
        )
      )

      // If any row was not updated, it means stock dropped below requested amount during the transaction
      for (let i = 0; i < updateResults.length; i++) {
        if (updateResults[i].rowsAffected === 0) {
          tx.rollback()
          throw new Error(`INSUFFICIENT_STOCK_FOR_${items[i].productId}`)
        }
      }

      return { ...orderWithCustomer, orderItems: insertedOrderItems }
    })

    const validatedOrder = orderWithItemsAndCustomerSchema.parse(result)

    return c.json(validatedOrder, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Order Creation Error:', error)

    // Handle the specific error thrown during transaction rollback
    if (error instanceof Error && error.message.startsWith('INSUFFICIENT_STOCK_FOR_')) {
      return c.json(
        {
          message:
            'The available stock changed while you were creating the order. Please refresh and check quantities.',
          success: false,
        },
        HttpStatusCodes.CONFLICT
      )
    }

    const sqliteError = error as SqliteError
    if (
      sqliteError?.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
      sqliteError?.cause?.code === 'SQLITE_CONSTRAINT_UNIQUE'
    ) {
      return c.json(
        { message: 'An order with this reference number already exists.', success: false },
        HttpStatusCodes.CONFLICT
      )
    }

    return c.json(
      { message: MESSAGES.COMMON.SERVER_ERROR, success: false },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

export const update: AppRouteHandler<UpdateRoute> = async (c) => {
  try {
    const user = c.get('user')
    const { id } = c.req.valid('param')
    const { orderItems: rawItems, ...orderData } = c.req.valid('json')

    // 1. Permission & Existence Check
    const existingOrder = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: { orderItems: true, customer: true },
    })

    if (!existingOrder) {
      return c.json(
        { message: MESSAGES.ORDER.NOT_FOUND, success: false },
        HttpStatusCodes.NOT_FOUND
      )
    }

    // 2. Customer Validation
    if (orderData?.customerId) {
      const customer = await db.query.customers.findFirst({
        where: eq(customers.id, orderData.customerId),
      })

      if (!customer) {
        return c.json(
          { message: MESSAGES.CUSTOMER.NOT_FOUND, success: false },
          HttpStatusCodes.BAD_REQUEST
        )
      }
    }

    // 2.1. Product Existence & Initial Stock Check
    const productIds = rawItems?.map((item) => item.productId) || []
    const existingProducts = await db.query.products.findMany({
      where: inArray(products.id, productIds),
    })

    if (productIds.length > 0 && existingProducts.length !== productIds.length) {
      console.info('Product IDs to validate:', existingProducts)
      const foundIds = existingProducts.map((p) => p.id)
      const missingIds = productIds.filter((productId) => !foundIds.includes(productId))
      return c.json(
        { message: `${MESSAGES.PRODUCT.NOT_FOUND}: ${missingIds.join(', ')}`, success: false },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    const canUpdateAll = hasPermission(user.permissions, PERMISSIONS.ORDERS.UPDATE)
    const canUpdateOwn = hasPermission(user.permissions, PERMISSIONS.ORDERS.UPDATE_OWN)

    if (!(canUpdateAll || (canUpdateOwn && existingOrder.createdBy === user.id))) {
      return c.json({ message: MESSAGES.AUTH.FORBIDDEN, success: false }, HttpStatusCodes.FORBIDDEN)
    }

    // 3. Business Rule: Status Lockdown
    if (['delivered', 'canceled'].includes(existingOrder.status)) {
      return c.json(
        { message: `Cannot modify ${existingOrder.status} orders`, success: false },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    // 4. Merge Duplicate Product IDs in the Input
    const items = rawItems?.reduce(
      (acc, item) => {
        if (acc[item.productId]) {
          acc[item.productId].quantity += item.quantity
        } else {
          acc[item.productId] = { ...item }
        }
        return acc
      },
      {} as Record<string, (typeof rawItems)[0]>
    )
    const finalItems = items ? Object.values(items) : undefined

    // 4.5 Pre-Transaction Stock Validation (UX Check)
    if (finalItems?.length) {
      const currentItemsMap = new Map(
        existingOrder.orderItems.map((item) => [item.productId, item.quantity])
      )
      const insufficientStock = finalItems
        .map((item) => {
          const currentQty = currentItemsMap.get(item.productId) || 0
          const qtyDifference = item.quantity - currentQty
          const product = existingProducts.find((p) => p.id === item.productId)

          return {
            productId: item.productId,
            name: product?.name, // Including the name makes the error much better
            qtyDifference,
            availableStock: product?.quantityInStock || 0,
            // It's invalid only if we need MORE than what is on the shelf
            isValid: qtyDifference <= 0 || (product?.quantityInStock || 0) >= qtyDifference,
          }
        })
        .filter((v) => !v.isValid)

      if (insufficientStock.length > 0) {
        return c.json(
          {
            message: 'Insufficient stock for some products',
            details: insufficientStock.map((s) => ({
              product: s.name || s.productId,
              additionalNeeded: s.qtyDifference,
              available: s.availableStock,
            })),
            success: false,
          },
          HttpStatusCodes.BAD_REQUEST
        )
      }
    }

    // 5. Transaction Logic
    const result = await db.transaction(async (tx) => {
      let updatedOrder = { ...existingOrder }

      // A. Update Order Header
      if (Object.keys(orderData).length > 0) {
        const [orderUpdated] = await tx
          .update(orders)
          .set(orderData)
          .where(eq(orders.id, id))
          .returning()
        updatedOrder = { ...updatedOrder, ...orderUpdated }
      }

      // B. Handle Items & Stock
      if (finalItems !== undefined) {
        const currentItemsMap = new Map(
          existingOrder.orderItems.map((i) => [i.productId, i.quantity])
        )
        const newItemsMap = new Map(finalItems.map((i) => [i.productId, i.quantity]))
        const allProductIds = new Set([...currentItemsMap.keys(), ...newItemsMap.keys()])

        // Update each affected product's stock concurrently
        const updateResults = await Promise.all(
          Array.from(allProductIds).map(async (productId) => {
            const oldQty = currentItemsMap.get(productId) ?? 0
            const newQty = newItemsMap.get(productId) ?? 0
            const diff = newQty - oldQty

            if (diff === 0) {
              return { rowsAffected: 1, productId }
            }

            // If diff > 0, we are taking MORE stock (need to check availability)
            // If diff < 0, we are returning stock (always valid)
            const res = await tx
              .update(products)
              .set({ quantityInStock: sql`${products.quantityInStock} - ${diff}` })
              .where(
                and(
                  eq(products.id, productId),
                  diff > 0 ? gte(products.quantityInStock, diff) : undefined
                )
              )

            return { rowsAffected: res.rowsAffected, productId } // Attach ID here
          })
        )

        for (const res of updateResults) {
          if (res.rowsAffected === 0) {
            tx.rollback()
            // Use res.productId directly!
            throw new Error(`STOCK_INSUFFICIENT_OR_PRODUCT_MISSING_${res.productId}`)
          }
        }

        // C. Sync Order Items Table (Delete and Re-insert is the cleanest way)
        await tx.delete(orderItems).where(eq(orderItems.orderId, id))
        const insertedItems = await tx
          .insert(orderItems)
          .values(finalItems.map((i) => ({ orderId: id, ...i })))
          .returning()

        updatedOrder.orderItems = insertedItems
      }

      return updatedOrder
    })

    const validatedOrder = orderWithItemsAndCustomerSchema.parse(result)

    return c.json(validatedOrder, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Update Order Error:', error)
    if (error instanceof Error && error.message.startsWith('STOCK_INSUFFICIENT')) {
      const productId = error.message.split('_').pop()

      return c.json(
        {
          message: `Update failed: One or more products (ID: ${productId}) no longer have enough stock to fulfill this change.`,
          success: false,
        },
        HttpStatusCodes.CONFLICT
      )
    }

    const sqliteError = error as SqliteError
    if (
      sqliteError?.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
      sqliteError?.cause?.code === 'SQLITE_CONSTRAINT_UNIQUE'
    ) {
      const field = parseUniqueField(sqliteError)
      const friendlyField = field === 'orderNumber' ? 'Order Number' : (field ?? 'Entry')

      return c.json(
        {
          message: `The ${friendlyField} you entered is already assigned to another order.`,
          success: false,
        },
        HttpStatusCodes.CONFLICT
      )
    }

    return c.json(
      { message: MESSAGES.COMMON.SERVER_ERROR, success: false },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

export const updateState: AppRouteHandler<UpdateStateRoute> = async (c) => {
  try {
    const user = c.get('user')

    const { id } = c.req.valid('param')

    const { status } = c.req.valid('json')

    const canUpdateStatus = hasPermission(user.permissions, PERMISSIONS.ORDERS.UPDATE_STATE)

    if (!canUpdateStatus) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const [existingOrder] = await db.query.orders.findMany({
      where: eq(orders.id, id),
      with: { orderItems: true, customer: true },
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
      .set({ status, deliveredAt: status === 'delivered' ? new Date() : null })
      .where(eq(orders.id, id))
      .returning()

    const validatedOrder = orderWithItemsAndCustomerSchema.parse({
      ...updatedOrder,
      ...existingOrder,
    })

    return c.json(validatedOrder, HttpStatusCodes.OK)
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

    // 1. Permission Check
    const canDeleteAll = hasPermission(user.permissions, PERMISSIONS.ORDERS.DELETE)
    const canDeleteOwn = hasPermission(user.permissions, PERMISSIONS.ORDERS.DELETE_OWN)

    if (!(canDeleteAll || canDeleteOwn)) {
      return c.json({ message: MESSAGES.AUTH.FORBIDDEN, success: false }, HttpStatusCodes.FORBIDDEN)
    }

    // 2. Fetch with Items
    const existingOrder = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: { orderItems: true },
    })

    if (!existingOrder) {
      return c.json(
        { message: MESSAGES.ORDER.NOT_FOUND, success: false },
        HttpStatusCodes.NOT_FOUND
      )
    }

    // 3. Ownership Check
    if (!canDeleteAll && canDeleteOwn && existingOrder.createdBy !== user.id) {
      return c.json({ message: MESSAGES.AUTH.FORBIDDEN, success: false }, HttpStatusCodes.FORBIDDEN)
    }

    // 4. Business Rule: Protect fulfilled orders
    // Usually, you don't delete delivered orders for accounting reasons
    if (existingOrder.status === 'delivered') {
      return c.json(
        { message: 'Cannot delete delivered orders', success: false },
        HttpStatusCodes.BAD_REQUEST
      )
    }

    await db.transaction(async (tx) => {
      // 5. Restore stock ONLY if the order was active (pending/processing)
      // If the state was 'canceled', stock was likely already returned during cancellation.
      if (existingOrder.status !== 'canceled' && existingOrder.orderItems?.length > 0) {
        await Promise.all(
          existingOrder.orderItems.map((item) =>
            tx
              .update(products)
              .set({
                quantityInStock: sql`${products.quantityInStock} + ${item.quantity}`,
              })
              .where(eq(products.id, item.productId))
          )
        )
      }

      // 6. Delete the order
      // Note: If you have ON DELETE CASCADE in your DB schema,
      // the orderItems will be deleted automatically.
      await tx.delete(orders).where(eq(orders.id, id))
    })

    return c.json({ message: MESSAGES.ORDER.DELETE_SUCCESS, success: true }, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during removing order:', error)
    return c.json(
      { message: MESSAGES.COMMON.SERVER_ERROR, success: false },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}
