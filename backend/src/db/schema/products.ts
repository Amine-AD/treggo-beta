import { relations } from 'drizzle-orm'
import { index, integer, real, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { users } from '@/db/schema/users'
import { categories } from './categories'
// import { inventories } from './inventories'
import { orderItems } from './orders'

export const enumProductState = ['draft', 'published', 'stopped', 'archived']

export type ProductState = (typeof enumProductState)[number]

export const products = sqliteTable(
  'products',
  {
    id: integer('id').primaryKey({ autoIncrement: true }).notNull(),
    sku: text('sku').notNull(),
    name: text('name').notNull(),
    description: text('description'),
    imageUrl: text('image_url'),
    price: real('price').notNull(),
    categoryId: integer('category_id')
      .references(() => categories.id, {
        onDelete: 'set null',
      })
      .notNull(),
    state: text('state').default('draft'),
    createdBy: integer('created_by')
      .references(() => users.id, {
        onDelete: 'set null',
      })
      .notNull(),
    quantityInStock: integer('quantity_in_stock').notNull(),
    lowStockThreshold: integer('low_stock_threshold').default(10),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date()),
  },
  (t) => [
    // Unique per org and sku
    unique('products_sku_uq').on(t.sku),
    // Helpful indexes
    index('products_created_by_idx').on(t.createdBy),
    index('products_category_id_idx').on(t.categoryId),
    index('products_state_idx').on(t.state),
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
  // inventories: many(inventories),
  orderItems: many(orderItems),
}))

export const selectProductSchema = createSelectSchema(products, {
  id: (schema) => schema.openapi({ example: 1 }),
  sku: (schema) => schema.openapi({ example: 'SKU123' }),
  name: (schema) => schema.openapi({ example: 'Product Name' }),
  description: (schema) => schema.openapi({ example: 'Product description' }),
  imageUrl: (schema) =>
    schema.openapi({
      example: 'https://cdn.pixabay.com/photo/2021/08/24/07/42/spa-6569843_1280.jpg',
    }),
  price: (schema) => schema.openapi({ example: 9.9 }),
  categoryId: (schema) => schema.openapi({ example: 1 }),
  state: (schema) => schema.openapi({ example: 'published' }),
  createdBy: (schema) => schema.openapi({ example: 1 }),
  quantityInStock: (schema) => schema.openapi({ example: 100 }),
  lowStockThreshold: (schema) => schema.openapi({ example: 10 }),
  createdAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
})

const imageUrlRegex = /^(https?:\/\/)?([a-zA-Z0-9.-]+)\.[a-zA-Z]{2,}(:[0-9]+)?(\/[^\s]*)?$/

export const insertProductSchema = createInsertSchema(products, {
  sku: (schema) =>
    schema
      .min(3, 'SKU must be at least 3 characters')
      .max(64, 'SKU must be at most 64 characters')
      .openapi({
        example: 'SKU123',
      }),
  name: (schema) =>
    schema.min(3, 'Name is required').max(255, 'Name is too long').openapi({
      example: 'Product Name',
    }),
  description: (schema) =>
    schema
      .min(10, 'Description must be at least 10 characters')
      .max(1000, 'Description must be at most 1000 characters')
      .openapi({ example: 'Product description' }),
  imageUrl: (schema) =>
    schema.regex(imageUrlRegex, 'Invalid image URL').openapi({
      example: 'https://cdn.pixabay.com/photo/2021/08/24/07/42/spa-6569843_1280.jpg',
    }),
  price: (schema) =>
    schema.positive('Price must be a positive number').openapi({
      example: 9.99, // Changed example to use proper decimal format
    }),
  quantityInStock: (schema) =>
    schema.int().positive('Quantity in stock must be a positive number').openapi({
      example: 100,
    }),
  lowStockThreshold: (schema) =>
    schema.int().positive('Low stock threshold must be a positive number').openapi({
      example: 10,
    }),
  state: (schema) =>
    schema
      .refine((val) => enumProductState.includes(val), {
        message: 'Invalid status value',
      })
      .openapi({
        example: 'published',
      }),
  categoryId: (schema) =>
    schema.int().positive('Category ID must be a positive number').openapi({
      example: 1,
    }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})

export const updateProductSchema = createUpdateSchema(products, {
  sku: (schema) =>
    schema
      .min(3, 'SKU must be at least 3 characters')
      .max(64, 'SKU must be at most 64 characters')
      .openapi({
        example: 'SKU123',
      }),
  name: (schema) =>
    schema.min(3, 'Name is required').max(255, 'Name is too long').openapi({
      example: 'Product Name',
    }),
  description: (schema) =>
    schema
      .min(10, 'Description must be at least 10 characters')
      .max(1000, 'Description must be at most 1000 characters')
      .openapi({ example: 'Product description' }),
  imageUrl: (schema) =>
    schema.regex(imageUrlRegex, 'Invalid image URL').openapi({
      example: 'https://cdn.pixabay.com/photo/2021/08/24/07/42/spa-6569843_1280.jpg',
    }),
  price: (schema) =>
    schema.positive('Price must be a positive number').openapi({
      example: 9.9,
    }),
  quantityInStock: (schema) =>
    schema.int().positive('Quantity in stock must be a positive number').openapi({
      example: 100,
    }),
  lowStockThreshold: (schema) =>
    schema.int().positive('Low stock threshold must be a positive number').openapi({
      example: 10,
    }),
  state: (schema) =>
    schema
      .refine((val) => enumProductState.includes(val), {
        message: 'Invalid status value',
      })
      .openapi({
        example: 'published',
      }),
  categoryId: (schema) =>
    schema.int().positive('Category ID must be a positive number').openapi({
      example: 1,
    }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})
