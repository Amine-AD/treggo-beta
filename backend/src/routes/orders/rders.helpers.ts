// orders.helpers.ts or within orders.handlers.ts

import { eq, inArray, sql } from 'drizzle-orm'
import type { SQLiteTransaction } from 'drizzle-orm/sqlite-core'
import type z from 'zod'
import { MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import db from '@/db'
import { customers, products } from '@/db/schema'
import type { selectOrderItemSchema, selectOrderSchema } from '@/db/schema/orders'
import type { selectUserSchema } from '@/db/schema/users'
import { hasPermission } from '@/helper/has-permission'

interface ValidationResult {
  isValid: boolean
  errorResponse?: any
}

type User = z.infer<typeof selectUserSchema>
type Order = z.infer<typeof selectOrderSchema>

// Helper: Check permissions
export const checkUpdatePermissions = (user: User, existingOrder: Order): ValidationResult => {
  const canUpdateAll = hasPermission(user.permissions, PERMISSIONS.ORDERS.UPDATE)
  const canUpdateOwn = hasPermission(user.permissions, PERMISSIONS.ORDERS.UPDATE_OWN)

  if (!(canUpdateAll || canUpdateOwn)) {
    return {
      isValid: false,
      errorResponse: {
        message: MESSAGES.AUTH.FORBIDDEN,
        success: false,
      },
    }
  }

  if (!canUpdateAll && canUpdateOwn && existingOrder.createdBy !== user.id) {
    return {
      isValid: false,
      errorResponse: {
        message: MESSAGES.AUTH.FORBIDDEN,
        success: false,
      },
    }
  }

  return { isValid: true }
}

// Helper: Business rule validations
export const validateBusinessRules = (existingOrder: Order): ValidationResult => {
  // Prevent updates to delivered/canceled orders
  if (existingOrder.state === 'delivered' || existingOrder.state === 'canceled') {
    return {
      isValid: false,
      errorResponse: {
        message: `Cannot modify orders that are ${existingOrder.state}`,
        success: false,
      },
    }
  }

  return { isValid: true }
}

// Helper: Validate customer if being updated
export const validateCustomer = async (
  customerId: number | undefined,
  existingCustomerId: number
): Promise<ValidationResult> => {
  if (customerId && customerId !== existingCustomerId) {
    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, customerId),
    })

    if (!customer) {
      return {
        isValid: false,
        errorResponse: {
          message: MESSAGES.CUSTOMER.NOT_FOUND,
          success: false,
        },
      }
    }
  }

  return { isValid: true }
}

type OrderItem = z.infer<typeof selectOrderItemSchema>

// Helper: Validate products and check duplicates
export const validateOrderItems = async (items: OrderItem[]): Promise<ValidationResult> => {
  // Check for duplicate products
  const productIds = items.map((item) => item.productId)
  const uniqueProductIds = [...new Set(productIds)]

  if (productIds.length !== uniqueProductIds.length) {
    return {
      isValid: false,
      errorResponse: {
        message:
          'Duplicate products are not allowed. Please consolidate quantities for the same product.',
        success: false,
      },
    }
  }

  // Helper: Validate all products exist
  const existingProducts = await db.query.products.findMany({
    where: inArray(products.id, uniqueProductIds),
    columns: { id: true, name: true },
  })

  const missingProductIds = uniqueProductIds.filter(
    (id) => !existingProducts.some((product) => product.id === id)
  )

  if (missingProductIds.length > 0) {
    return {
      isValid: false,
      errorResponse: {
        message: `Products not found: ${missingProductIds.join(', ')}`,
        success: false,
      },
    }
  }

  return { isValid: true }
}

type Transaction = Parameters<typeof db.transaction>[0]
// Helper: Update stock quantities
export const updateProductStock = async (
  tx: Transaction,
  currentItems: OrderItem[],
  newItems: OrderItem[]
): Promise<void> => {
  const currentItemsMap = new Map(currentItems.map((item) => [item.productId, item.quantity]))

  const newItemsMap = new Map(newItems.map((item) => [item.productId, item.quantity]))

  const allAffectedProductIds = new Set([...currentItemsMap.keys(), ...newItemsMap.keys()])

  const stockUpdates = Array.from(allAffectedProductIds)
    .map((productId) => {
      const currentQty = currentItemsMap.get(productId) || 0
      const newQty = newItemsMap.get(productId) || 0
      const qtyDifference = newQty - currentQty

      if (qtyDifference !== 0) {
        return tx
          .update(products)
          .set({
            quantityInStock: sql`${products.quantityInStock} - ${qtyDifference}`,
          })
          .where(eq(products.id, productId))
      }
      return null
    })
    .filter(Boolean)

  if (stockUpdates.length > 0) {
    await Promise.all(stockUpdates)
  }
}

// Main handler - now much simpler
// export const update: AppRouteHandler<UpdateRoute> = async (c) => {
//   try {
//     const user = c.get('user')
//     const { id } = c.req.valid('param')
//     const { orderItems: items, ...order } = c.req.valid('json')

//     // Get existing order
//     const existingOrder = await db.query.orders.findFirst({
//       where: eq(orders.id, id),
//       with: {
//         orderItems: true,
//         customer: { columns: { id: true, name: true } },
//       },
//     })

//     if (!existingOrder) {
//       return c.json(
//         { message: MESSAGES.ORDER.NOT_FOUND, success: false },
//         HttpStatusCodes.NOT_FOUND
//       )
//     }

//     // Validation chain
//     const permissionCheck = checkUpdatePermissions(user, existingOrder)
//     if (!permissionCheck.isValid) {
//       return c.json(permissionCheck.errorResponse, HttpStatusCodes.FORBIDDEN)
//     }

//     const businessRuleCheck = validateBusinessRules(existingOrder, order)
//     if (!businessRuleCheck.isValid) {
//       return c.json(businessRuleCheck.errorResponse, HttpStatusCodes.BAD_REQUEST)
//     }

//     const customerCheck = await validateCustomer(order.customerId, existingOrder.customerId)
//     if (!customerCheck.isValid) {
//       return c.json(customerCheck.errorResponse, HttpStatusCodes.NOT_FOUND)
//     }

//     // Validate items if provided
//     if (items !== undefined) {
//       const itemsCheck = await validateOrderItems(items)
//       if (!itemsCheck.isValid) {
//         return c.json(itemsCheck.errorResponse, HttpStatusCodes.BAD_REQUEST)
//       }
//     }

//     // Database transaction
//     const result = await db.transaction(async (tx) => {
//       let updatedOrder = existingOrder

//       // Update order fields if provided
//       if (Object.keys(order).length > 0) {
//         const [newOrder] = await tx
//           .update(orders)
//           .set({ ...order, updatedAt: new Date() })
//           .where(eq(orders.id, id))
//           .returning()

//         updatedOrder = { ...updatedOrder, ...newOrder }
//       }

//       // Handle order items update if provided
//       if (items !== undefined) {
//         await tx.delete(orderItems).where(eq(orderItems.orderId, id))

//         const orderItemsToInsert = items.map((item) => ({
//           orderId: id,
//           productId: item.productId,
//           quantity: item.quantity,
//         }))

//         const updatedOrderItems = await tx.insert(orderItems).values(orderItemsToInsert).returning()

//         // Update stock
//         await updateProductStock(tx, existingOrder.orderItems, items)

//         return { ...updatedOrder, orderItems: updatedOrderItems }
//       }

//       return { ...updatedOrder, orderItems: existingOrder.orderItems }
//     })

//     console.info(`Order updated successfully: ${result.orderNumber} by user ${user.id}`)
//     return c.json(result, HttpStatusCodes.OK)
//   } catch (error) {
//     console.error('Unexpected error during order update:', error)

//     const sqliteError = error as SqliteError

//     if (
//       sqliteError?.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
//       sqliteError?.cause?.code === 'SQLITE_CONSTRAINT_UNIQUE'
//     ) {
//       const field = parseUniqueField(sqliteError)
//       return c.json(
//         { message: `${field ?? 'Field'} already exists`, success: false },
//         HttpStatusCodes.CONFLICT
//       )
//     }

//     if (
//       sqliteError?.code === 'SQLITE_CONSTRAINT_FOREIGNKEY' ||
//       sqliteError?.cause?.code === 'SQLITE_CONSTRAINT_FOREIGNKEY'
//     ) {
//       return c.json(
//         { message: 'Invalid reference to customer or product', success: false },
//         HttpStatusCodes.BAD_REQUEST
//       )
//     }

//     return c.json(
//       { message: MESSAGES.COMMON.SERVER_ERROR, success: false },
//       HttpStatusCodes.INTERNAL_SERVER_ERROR
//     )
//   }
// }
