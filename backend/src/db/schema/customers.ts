import { relations } from 'drizzle-orm'
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { users } from '@/db/schema/users'
import { orders } from './orders'

export const customers = sqliteTable(
  'customers',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    name: text('name').notNull(),
    address: text('address').notNull(),
    city: text('city').notNull(),
    phone: text('phone').notNull(),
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
    // Helpful indexes
    index('customers_created_by_idx').on(t.createdBy),
  ]
)

export const customersRelations = relations(customers, ({ many, one }) => ({
  createdBy: one(users, {
    fields: [customers.createdBy],
    references: [users.id],
  }),
  orders: many(orders),
}))

export const selectCustomerSchema = createSelectSchema(customers, {
  id: (schema) => schema.openapi({ example: 1 }),
  name: (schema) => schema.openapi({ example: 'John Doe' }),
  address: (schema) => schema.openapi({ example: '123 Main St' }),
  city: (schema) => schema.openapi({ example: 'Anytown' }),
  phone: (schema) => schema.openapi({ example: '0612345678' }),
  createdBy: (schema) => schema.openapi({ example: 1 }),
  createdAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
})

const moroccanPhoneRegex = /^06\d{8}$/

export const insertCustomerSchema = createInsertSchema(customers, {
  name: (schema) =>
    schema.min(3, 'Name is too short').max(255, 'Name is too long').openapi({
      example: 'John Doe',
    }),
  address: (schema) =>
    schema.min(5, 'Address must be at least 5 characters').max(255, 'Address is too long').openapi({
      example: '123 Main St',
    }),
  city: (schema) =>
    schema.min(3, 'City must be at least 3 characters').max(100, 'City name is too long').openapi({
      example: 'Anytown',
    }),
  phone: (schema) =>
    schema.regex(moroccanPhoneRegex, 'Invalid phone number').openapi({
      example: '0612345678',
    }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})

export const updateCustomerSchema = createUpdateSchema(customers, {
  name: (schema) =>
    schema.min(3, 'Name is too short').max(255, 'Name is too long').openapi({
      example: 'John Doe',
    }),
  address: (schema) =>
    schema.min(5, 'Address must be at least 5 characters').max(255, 'Address is too long').openapi({
      example: '123 Main St',
    }),
  city: (schema) =>
    schema.min(3, 'City must be at least 3 characters').max(100, 'City name is too long').openapi({
      example: 'Anytown',
    }),
  phone: (schema) =>
    schema.regex(moroccanPhoneRegex, 'Invalid phone number').openapi({
      example: '0612345678',
    }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})
