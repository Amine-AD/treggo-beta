import type { z } from '@hono/zod-openapi'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { categories } from '../schema/categories'

export const selectCategorySchema = createSelectSchema(categories, {
  id: (schema) => schema.openapi({ example: 1 }),
  name: (schema) => schema.openapi({ example: 'Category Name' }),
  description: (schema) => schema.openapi({ example: 'Category description' }),
  createdBy: (schema) => schema.openapi({ example: 1 }),
  createdAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
})

export const insertCategorySchema = createInsertSchema(categories, {
  name: (schema) =>
    schema
      .trim()
      .min(3, 'Category name is required (minimum 3 characters)')
      .max(255, 'Category name cannot exceed 255 characters')
      .openapi({
        example: 'Category Name',
      }),
  description: (schema) =>
    schema
      .trim()
      .refine((val) => !val || val.length >= 5, 'Description must be at least 5 characters')
      .max(500, 'Description cannot exceed 500 characters')
      .openapi({ example: 'Products related to electronics and technology' }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})

export const updateCategorySchema = createUpdateSchema(categories, {
  name: (schema) =>
    schema
      .trim()
      .min(3, 'Category name is required (minimum 3 characters)')
      .max(255, 'Category name cannot exceed 255 characters')
      .openapi({
        example: 'Category Name',
      }),
  description: (schema) =>
    schema
      .trim()
      .refine((val) => !val || val.length >= 5, 'Description must be at least 5 characters')
      .max(500, 'Description cannot exceed 500 characters')
      .openapi({ example: 'Products related to electronics and technology' }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})

export type TCategory = z.infer<typeof selectCategorySchema>

export type TCategoryInsert = z.infer<typeof insertCategorySchema>

export type TCategoryUpdate = z.infer<typeof updateCategorySchema>
