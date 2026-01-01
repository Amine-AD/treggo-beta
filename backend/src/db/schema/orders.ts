import { createId } from '@paralleldrive/cuid2'
import { relations } from 'drizzle-orm'
import { index, integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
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
    createdAt: integer('created_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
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
    createdAt: integer('created_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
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
