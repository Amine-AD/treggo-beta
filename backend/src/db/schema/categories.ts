import { relations } from 'drizzle-orm'
import { index, integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
import { products } from './products'
import { users } from './users'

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
    createdAt: integer('created_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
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
