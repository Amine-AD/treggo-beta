import { z } from '@hono/zod-openapi'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { selectCustomerSchema } from '@/db/schemas/customer-schemas'
import { orderItems, orders } from '../schema/orders'

export const ORDER_STATUS_LIST = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  READY: 'ready',
  OUT_FOR_DELIVERY: 'out for delivery',
  DELIVERED: 'delivered',
  CANCELED: 'canceled',
  REJECTED: 'rejected',
  PARTIALLY_DELIVERED: 'partially delivered',
}

export type OrderStatus = (typeof ORDER_STATUS_LIST)[keyof typeof ORDER_STATUS_LIST]

export const selectOrderSchema = createSelectSchema(orders, {
  id: (schema) => schema.openapi({ example: 1 }),
  orderNumber: (schema) => schema.openapi({ example: 'ORD-123456789' }),
  createdBy: (schema) => schema.openapi({ example: 1 }),
  customerId: (schema) => schema.openapi({ example: 1 }),
  status: (schema) => schema.pipe(z.enum(ORDER_STATUS_LIST)).openapi({ example: 'pending' }),
  deliveredAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
  address: (schema) => schema.openapi({ example: '123 Main St' }),
  city: (schema) => schema.openapi({ example: 'Anytown' }),
  createdAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
})

export const insertOrderSchema = createInsertSchema(orders, {
  customerId: (schema) =>
    schema.int().positive('Please select a customer for this order').openapi({
      example: 1,
    }),
  address: (schema) =>
    schema
      .min(5, 'AAddress is too short (minimum 5 characters)')
      .max(255, 'Address is too long (maximum 255 characters)')
      .openapi({
        example: '123 Main St',
      }),
  city: (schema) =>
    schema
      .min(3, 'City name must be at least 3 characters')
      .max(100, 'City name is too long (maximum 100 characters)')
      .openapi({
        example: 'Anytown',
      }),
}).omit({
  id: true,
  orderNumber: true,
  createdBy: true,
  status: true,
  deliveredAt: true,
  createdAt: true,
  updatedAt: true,
})

const orderNumberRegex = /^ORD-[a-zA-Z0-9]+$/

export const updateOrderSchema = createUpdateSchema(orders, {
  orderNumber: (schema) =>
    schema
      .regex(
        orderNumberRegex,
        'Order number must start with ORD- followed by alphanumeric characters'
      )
      .openapi({ example: 'ORD-n1x3bbvcu7272sia7jbyxsh0' }),
  customerId: (schema) =>
    schema.int().positive('Please select a customer for this order').openapi({
      example: 1,
    }),
  address: (schema) =>
    schema
      .min(5, 'AAddress is too short (minimum 5 characters)')
      .max(255, 'Address is too long (maximum 255 characters)')
      .openapi({
        example: '123 Main St',
      }),
  city: (schema) =>
    schema
      .min(3, 'City name must be at least 3 characters')
      .max(100, 'City name is too long (maximum 100 characters)')
      .openapi({
        example: 'Anytown',
      }),
}).omit({
  id: true,
  createdBy: true,
  status: true,
  deliveredAt: true,
  createdAt: true,
  updatedAt: true,
})

export const selectOrderItemSchema = createSelectSchema(orderItems, {
  id: (schema) => schema.openapi({ example: 1 }),
  orderId: (schema) => schema.openapi({ example: 1 }),
  productId: (schema) => schema.openapi({ example: 1 }),
  quantity: (schema) => schema.openapi({ example: 10 }),
  createdAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
})

export const insertOrderItemSchema = createInsertSchema(orderItems, {
  productId: (schema) =>
    schema.int().positive('Please select a valid product').openapi({ example: 1 }),
  quantity: (schema) => schema.int().min(1, 'Quantity must be 1 or more').openapi({ example: 10 }),
}).omit({
  id: true,
  orderId: true,
  createdAt: true,
  updatedAt: true,
})

export const updateOrderItemSchema = createUpdateSchema(orderItems, {
  productId: (schema) =>
    schema.int().positive('Please select a valid product').openapi({ example: 1 }),
  quantity: (schema) =>
    schema.int().nonnegative('Quantity must be 1 or more').openapi({ example: 10 }),
}).omit({
  id: true,
  orderId: true,
  createdAt: true,
  updatedAt: true,
})

export const orderWithItemsAndCustomerSchema = selectOrderSchema.extend({
  orderItems: z.array(selectOrderItemSchema),
  customer: selectCustomerSchema,
})

export const insertOrderWithItemsSchema = insertOrderSchema.extend({
  orderItems: z.array(insertOrderItemSchema).min(1, 'Your order must contain at least one product'),
})

export const updateOrderWithItemsSchema = updateOrderSchema.extend({
  orderItems: z
    .array(insertOrderItemSchema)
    .min(1, 'Your order must contain at least one product')
    .optional(),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUS_LIST, 'Please provide a valid order status').openapi({
    example: ORDER_STATUS_LIST.PENDING,
  }),
})

export type TOrderSelect = z.infer<typeof selectOrderSchema>

export type TOrderInsert = z.infer<typeof insertOrderSchema>

export type TOrderUpdate = z.infer<typeof updateOrderSchema>

export type TOrderItemSelect = z.infer<typeof selectOrderItemSchema>

export type TOrderWithItemsAndCustomerSelect = z.infer<typeof orderWithItemsAndCustomerSchema>

export type TOrderWithItemsInsert = z.infer<typeof insertOrderWithItemsSchema>

export type TOrderWithItemsUpdate = z.infer<typeof updateOrderWithItemsSchema>
