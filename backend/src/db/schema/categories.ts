import { relations } from 'drizzle-orm'
import { index, integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import z from 'zod'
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

export const selectCategorySchema = createSelectSchema(categories)

const requiredId = (fieldName: string) => () =>
  z.preprocess(
    (v) => (v === undefined || v === null || v === '' ? -1 : v),
    z.coerce.number().int().min(1, `${fieldName} is required`)
  )

export const insertCategorySchema = createInsertSchema(categories, {
  name: (schema) => schema.min(1, 'Name is required').max(255, 'Name is too long'),
  createdBy: requiredId('User id'),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export const updateCategorySchema = createUpdateSchema(categories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})
