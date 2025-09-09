import { relations } from 'drizzle-orm'
import { index, integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { users } from '@/db/schema/users'
import { products } from './products'

export const categories = sqliteTable(
  'categories',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    name: text('name').notNull(),
    description: text('description'),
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
    // Unique per name
    unique('categories_name_uq').on(t.name),
    // Helpful indexes
    index('categories_created_by_idx').on(t.createdBy),
  ]
)

export const categoriesRelations = relations(categories, ({ many, one }) => ({
  createdBy: one(users, {
    fields: [categories.createdBy],
    references: [users.id],
  }),
  products: many(products),
}))

export const selectCategorySchema = createSelectSchema(categories, {
  id: (schema) => schema.openapi({ example: 1 }),
  name: (schema) => schema.openapi({ example: 'Category Name' }),
  description: (schema) => schema.openapi({ example: 'Category description' }),
  createdBy: (schema) => schema.openapi({ example: 1 }),
  createdAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
})

export const insertCategorySchema = createInsertSchema(categories, {
  name: (schema) =>
    schema.min(3, 'Name is too short').max(255, 'Name is too long').openapi({
      example: 'Category Name',
    }),
  description: (schema) =>
    schema
      .min(10, 'Description must be at least 10 characters')
      .max(1000, 'Description must be at most 1000 characters')
      .openapi({ example: 'Category description' }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})

export const updateCategorySchema = createUpdateSchema(categories, {
  name: (schema) =>
    schema.min(3, 'Name is too short').max(255, 'Name is too long').openapi({
      example: 'Category Name',
    }),
  description: (schema) =>
    schema
      .min(10, 'Description must be at least 10 characters')
      .max(1000, 'Description must be at most 1000 characters')
      .openapi({ example: 'Category description' }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})
