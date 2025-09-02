import { relations } from 'drizzle-orm'
import { index, integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { orderItems } from '@/db/schema/orders'
import { users } from '@/db/schema/users'
import { inventories } from './inventories'

export const warehouses = sqliteTable(
  'warehouses',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    number: text('number').notNull(),
    name: text('name').notNull(),
    address: text('address').notNull(),
    city: text('city').notNull(),
    createdBy: integer('created_by')
      .references(() => users.id, {
        onDelete: 'set null',
      })
      .notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date()),
  },
  (t) => [
    // Unique per number
    unique('warehouses_number_uq').on(t.number),
    // Helpful indexes
    index('warehouses_created_by_idx').on(t.createdBy),
  ]
)

export const warehousesRelations = relations(warehouses, ({ many, one }) => ({
  createdBy: one(users, {
    fields: [warehouses.createdBy],
    references: [users.id],
  }),
  inventories: many(inventories),
  orderItems: many(orderItems),
}))

export const selectWarehouseSchema = createSelectSchema(warehouses)

export const insertWarehouseSchema = createInsertSchema(warehouses, {
  number: (schema) => schema.min(1, 'Warehouse number is required'),
  name: (schema) => schema.min(1, 'Warehouse name is required'),
  address: (schema) => schema.min(1, 'Warehouse address is required'),
  city: (schema) => schema.min(1, 'Warehouse city is required'),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export const updateWarehouseSchema = createUpdateSchema(warehouses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})
