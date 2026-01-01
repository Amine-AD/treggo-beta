import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import z from 'zod'
import { orderItems, orders } from '../schema/orders'

export const enumOrderState = ['pending', 'in progress', 'prepared', 'delivered', 'canceled']

export const selectOrderSchema = createSelectSchema(orders, {
  id: (schema) => schema.openapi({ example: 1 }),
  orderNumber: (schema) => schema.openapi({ example: 'ORD-123456789' }),
  createdBy: (schema) => schema.openapi({ example: 1 }),
  customerId: (schema) => schema.openapi({ example: 1 }),
  state: (schema) => schema.openapi({ example: 'pending' }),
  deliveredAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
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
    schema.int().positive('Customer ID must be a positive number').openapi({
      example: 1,
    }),
  address: (schema) =>
    schema.min(5, 'Address must be at least 5 characters').max(255, 'Address is too long').openapi({
      example: '123 Main St',
    }),
  city: (schema) =>
    schema.min(3, 'City must be at least 3 characters').max(100, 'City name is too long').openapi({
      example: 'Anytown',
    }),
}).omit({
  id: true,
  orderNumber: true,
  createdBy: true,
  state: true,
  deliveredAt: true,
  createdAt: true,
  updatedAt: true,
})

const orderNumberRegex = /^ORD-\d+$/

export const updateOrderSchema = createUpdateSchema(orders, {
  orderNumber: (schema) =>
    schema.regex(orderNumberRegex, 'Invalid order number').openapi({ example: 'ORD-123456789' }),
  customerId: (schema) =>
    schema.int().positive('Customer ID must be a positive number').openapi({
      example: 1,
    }),
  address: (schema) =>
    schema.min(5, 'Address must be at least 5 characters').max(255, 'Address is too long').openapi({
      example: '123 Main St',
    }),
  city: (schema) =>
    schema.min(3, 'City must be at least 3 characters').max(100, 'City name is too long').openapi({
      example: 'Anytown',
    }),
}).omit({
  id: true,
  createdBy: true,
  state: true,
  deliveredAt: true,
  createdAt: true,
  updatedAt: true,
})

export const updateOrderStateSchema = z.object({
  state: z
    .string()
    .refine((val): val is string => val !== null && val !== undefined, {
      message: 'State is required',
    })
    .refine((val) => enumOrderState.includes(val), {
      message: 'Invalid state value',
    })
    .openapi({
      example: 'delivered',
    }),
})

export const selectOrderItemSchema = createSelectSchema(orderItems, {
  id: (schema) => schema.openapi({ example: 1 }),
  orderId: (schema) => schema.openapi({ example: 1 }),
  productId: (schema) => schema.openapi({ example: 1 }),
  quantity: (schema) => schema.openapi({ example: 10 }),
  createdAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
})

export const insertOrderItemSchema = createInsertSchema(orderItems, {
  productId: (schema) =>
    schema.int().positive('Valid product ID is required').openapi({ example: 1 }),
  quantity: (schema) =>
    schema.int().positive('Valid quantity is required').openapi({ example: 10 }),
}).omit({
  id: true,
  orderId: true,
  createdAt: true,
  updatedAt: true,
})

export const updateOrderItemSchema = createUpdateSchema(orderItems, {
  productId: (schema) =>
    schema.int().positive('Valid product ID is required').openapi({ example: 1 }),
  quantity: (schema) =>
    schema.int().positive('Valid quantity is required').openapi({ example: 10 }),
}).omit({
  id: true,
  orderId: true,
  createdAt: true,
  updatedAt: true,
})
