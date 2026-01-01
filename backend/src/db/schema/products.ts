import { relations } from 'drizzle-orm'
import { index, integer, real, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
import { categories } from './categories'
import { orderItems } from './orders'
import { users } from './users'

export const products = sqliteTable(
  'products',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    sku: text('sku').notNull(),
    barcode: text('barcode'),
    name: text('name').notNull(),
    description: text('description'),
    images: text('images', { mode: 'json' }).$type<string[]>().notNull(),
    price: real('price').notNull(),
    categoryId: integer('category_id')
      .references(() => categories.id, {
        onDelete: 'set null',
      })
      .notNull(),
    status: text('status').default('draft').notNull(),
    createdBy: integer('created_by')
      .references(() => users.id, {
        onDelete: 'set null',
      })
      .notNull(),
    quantityInStock: integer('quantity_in_stock').notNull(),
    lowStockThreshold: integer('low_stock_threshold').default(0).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => [
    // Unique per org and sku
    unique('products_sku_uq').on(t.sku),
    unique('products_barcode_uq').on(t.barcode),
    // Helpful indexes
    index('products_created_by_idx').on(t.createdBy),
    index('products_category_id_idx').on(t.categoryId),
    index('products_status_idx').on(t.status),
  ]
)

export const productsRelations = relations(products, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [products.createdBy],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  orderItems: many(orderItems),
}))
