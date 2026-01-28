import { z } from '@hono/zod-openapi'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { products } from '../schema/products'

export const PRODUCT_STATUS_LIST = {
  PUBLISHED: 'published',
  DRAFT: 'draft',
  STOPPED: 'stopped',
  ARCHIVED: 'archived',
} as const

export type ProductStatus = (typeof PRODUCT_STATUS_LIST)[keyof typeof PRODUCT_STATUS_LIST]

export const selectProductSchema = createSelectSchema(products, {
  id: (schema) => schema.openapi({ example: 1 }),
  sku: (schema) => schema.openapi({ example: 'SKU123' }),
  name: (schema) => schema.openapi({ example: 'Product Name' }),
  description: (schema) => schema.openapi({ example: 'Product description' }),
  images: (schema) =>
    schema.openapi({
      example: ['https://cdn.pixabay.com/photo/2021/08/24/07/42/spa-6569843_1280.jpg'],
    }),
  price: (schema) => schema.openapi({ example: 9.9 }),
  categoryId: (schema) => schema.openapi({ example: 1 }),
  status: (schema) =>
    schema.pipe(z.enum(PRODUCT_STATUS_LIST)).openapi({
      example: PRODUCT_STATUS_LIST.PUBLISHED,
    }),
  createdBy: (schema) => schema.openapi({ example: 1 }),
  quantityInStock: (schema) => schema.openapi({ example: 100 }),
  lowStockThreshold: (schema) => schema.openapi({ example: 10 }),
  createdAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
})

export const insertProductSchema = createInsertSchema(products, {
  sku: (schema) =>
    schema
      .trim()
      .min(3, 'SKU is required (minimum 3 characters)')
      .max(64, 'SKU cannot exceed 64 characters')
      .openapi({
        example: 'SKU123',
      }),
  barcode: (schema) =>
    schema
      .trim()
      .refine((val) => !val || val.length >= 3, 'Barcode must be at least 3 characters')
      .max(64, 'Barcode cannot exceed 64 characters')
      .openapi({
        example: '897879',
      }),
  name: (schema) =>
    schema
      .trim()
      .min(3, 'Product name is required (minimum 3 characters)')
      .max(255, 'Product name cannot exceed 255 characters')
      .openapi({
        example: 'Product Name',
      }),
  description: (schema) =>
    schema
      .trim()
      .refine((val) => !val || val.length >= 10, 'Description must be at least 10 characters')
      .max(1000, 'Description cannot exceed 1000 characters')
      .openapi({ example: 'Product description' }),
  images: () =>
    z
      .array(z.url('Invalid image URL format'))
      .min(1, 'At least one product image is required')
      .max(10, 'Cannot upload more than 10 images')
      .openapi({
        example: ['https://cdn.pixabay.com/photo/2021/08/24/07/42/spa-6569843_1280.jpg'],
      }),
  price: (schema) =>
    schema.nonnegative('Price must be zero or greater').openapi({
      example: 9.9,
    }),
  quantityInStock: (schema) =>
    schema
      .int('Quantity must be a whole number')
      .nonnegative('Quantity cannot be negative')
      .openapi({
        example: 100,
      }),
  lowStockThreshold: (schema) =>
    schema
      .int('Low stock threshold must be a whole number')
      .nonnegative('Low stock threshold cannot be negative')
      .openapi({
        example: 10,
      }),
  status: (schema) =>
    schema
      .trim()
      .min(1, 'Product status is required')
      .refine(
        (val) => !val || Object.values(PRODUCT_STATUS_LIST).includes(val as ProductStatus),
        `Status must be one of: ${Object.values(PRODUCT_STATUS_LIST).join(', ')}`
      )
      .openapi({
        example: 'published',
      }),
  categoryId: () =>
    z.int('Category is required').positive('Category is required').openapi({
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
      .trim()
      .min(3, 'SKU is required (minimum 3 characters)')
      .max(64, 'SKU cannot exceed 64 characters')
      .openapi({
        example: 'SKU123',
      }),
  barcode: (schema) =>
    schema
      .trim()
      .refine((val) => !val || val.length >= 3, 'Barcode must be at least 3 characters')
      .max(64, 'Barcode cannot exceed 64 characters')
      .openapi({
        example: '897879',
      }),
  name: (schema) =>
    schema
      .trim()
      .min(3, 'Product name is required (minimum 3 characters)')
      .max(255, 'Product name cannot exceed 255 characters')
      .openapi({
        example: 'Product Name',
      }),
  description: (schema) =>
    schema
      .trim()
      .refine((val) => !val || val.length >= 10, 'Description must be at least 10 characters')
      .max(1000, 'Description cannot exceed 1000 characters')
      .openapi({ example: 'Product description' }),
  images: () =>
    z
      .array(z.url('Invalid image URL format'))
      .min(1, 'At least one product image is required')
      .max(10, 'Cannot upload more than 10 images')
      .openapi({
        example: ['https://cdn.pixabay.com/photo/2021/08/24/07/42/spa-6569843_1280.jpg'],
      }),
  price: (schema) =>
    schema.nonnegative('Price must be zero or greater').openapi({
      example: 9.9,
    }),
  quantityInStock: (schema) =>
    schema
      .int('Quantity must be a whole number')
      .nonnegative('Quantity cannot be negative')
      .openapi({
        example: 100,
      }),
  lowStockThreshold: (schema) =>
    schema
      .int('Low stock threshold must be a whole number')
      .nonnegative('Low stock threshold cannot be negative')
      .openapi({
        example: 10,
      }),
  status: (schema) =>
    schema
      .trim()
      .min(1, 'Product status is required')
      .refine(
        (val) => !val || Object.values(PRODUCT_STATUS_LIST).includes(val as ProductStatus),
        `Status must be one of: ${Object.values(PRODUCT_STATUS_LIST).join(', ')}`
      )
      .openapi({
        example: 'published',
      }),
  categoryId: () =>
    z.int('Category is required').positive('Category is required').openapi({
      example: 1,
    }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})

export type TProduct = z.infer<typeof selectProductSchema>

export const selectProductWithCategorySchema = selectProductSchema.extend({
  categoryName: z.string().openapi({ example: 'Category Name' }),
})

// Update your type
export type TProductWithCategory = z.infer<typeof selectProductWithCategorySchema>

export const insertProductSchemaTyped = insertProductSchema.extend({
  status: z.enum(PRODUCT_STATUS_LIST),
})

export type TProductInsert = z.infer<typeof insertProductSchemaTyped>

export const updateProductSchemaTyped = updateProductSchema.extend({
  status: z.enum(PRODUCT_STATUS_LIST).optional(),
})

export type TProductUpdate = z.infer<typeof updateProductSchemaTyped>
