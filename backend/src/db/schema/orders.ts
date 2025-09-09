import { createId } from '@paralleldrive/cuid2'
import { relations } from 'drizzle-orm'
import { index, integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { customers } from './customers'
import { products } from './products'
import { users } from './users'

export const enumOrderState = ['pending', 'in progress', 'prepared', 'delivered', 'canceled']

export type OrderState = (typeof enumOrderState)[number]

export const orders = sqliteTable(
  'orders',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    orderNumber: text('order_number')
      .unique()
      .$defaultFn(() => `ORD-${createId()}`),
    createdBy: integer('created_by')
      .references(() => users.id, {
        onDelete: 'set null',
      })
      .notNull(),
    customerId: integer('customer_id')
      .references(() => customers.id)
      .notNull(),
    state: text('state').default('pending'),
    deliveredAt: integer('delivered_at', { mode: 'timestamp' }),
    address: text('address').notNull(),
    city: text('city').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date()),
  },
  (t) => [
    // Unique per org and order number
    unique('orders_order_number_uq').on(t.orderNumber),
    // Helpful indexes
    index('orders_created_by_idx').on(t.createdBy),
    index('orders_customer_id_idx').on(t.customerId),
    index('orders_state_idx').on(t.state),
  ]
)

export const ordersRelations = relations(orders, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [orders.createdBy],
    references: [users.id],
  }),
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  orderItems: many(orderItems),
}))

export const selectOrderSchema = createSelectSchema(orders, {
  id: (schema) => schema.openapi({ example: 1 }),
  orderNumber: (schema) => schema.openapi({ example: 'ORD-123456789' }),
  createdBy: (schema) => schema.openapi({ example: 1 }),
  customerId: (schema) => schema.openapi({ example: 1 }),
  state: (schema) => schema.openapi({ example: 'pending' }),
  deliveredAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
  address: (schema) => schema.openapi({ example: '123 Main St' }),
  city: (schema) => schema.openapi({ example: 'Anytown' }),
  createdAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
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
  state: (schema) =>
    schema
      .refine((val) => enumOrderState.includes(val), {
        message: 'Invalid state value',
      })
      .openapi({
        example: 'delivered',
      }),
  deliveredAt: (schema) =>
    schema.openapi({
      example: new Date().toISOString(),
    }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})

export const orderItems = sqliteTable(
  'order_items',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    orderId: integer('order_id')
      .references(() => orders.id, {
        onDelete: 'cascade',
      })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id)
      .notNull(),
    quantity: integer('quantity').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date()),
  },
  (t) => [
    unique('order_items_order_product_uq').on(t.orderId, t.productId),
    index('order_items_order_id_idx').on(t.orderId),
    index('order_items_product_id_idx').on(t.productId),
  ]
)

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}))

export const selectOrderItemSchema = createSelectSchema(orderItems, {
  id: (schema) => schema.openapi({ example: 1 }),
  orderId: (schema) => schema.openapi({ example: 1 }),
  productId: (schema) => schema.openapi({ example: 1 }),
  quantity: (schema) => schema.openapi({ example: 10 }),
  createdAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
})

export const insertOrderItemSchema = createInsertSchema(orderItems, {
  orderId: (schema) => schema.int().positive('Valid order ID is required').openapi({ example: 1 }),
  productId: (schema) =>
    schema.int().positive('Valid product ID is required').openapi({ example: 1 }),
  quantity: (schema) =>
    schema.int().positive('Valid quantity is required').openapi({ example: 10 }),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export const updateOrderItemSchema = createUpdateSchema(orderItems, {
  orderId: (schema) => schema.int().positive('Valid order ID is required').openapi({ example: 1 }),
  productId: (schema) =>
    schema.int().positive('Valid product ID is required').openapi({ example: 1 }),
  quantity: (schema) =>
    schema.int().positive('Valid quantity is required').openapi({ example: 10 }),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})
