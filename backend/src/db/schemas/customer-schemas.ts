import type { z } from '@hono/zod-openapi'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { moroccanPhoneRegex } from '../../helper/schema-validation'
import { customers } from '../schema/customers'

export const selectCustomerSchema = createSelectSchema(customers, {
  id: (schema) => schema.openapi({ example: 1 }),
  name: (schema) => schema.openapi({ example: 'John Doe' }),
  address: (schema) => schema.openapi({ example: '123 Main St, Apt 4B' }),
  city: (schema) => schema.openapi({ example: 'Casablanca' }),
  phone: (schema) => schema.openapi({ example: '0612345678' }),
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

export const insertCustomerSchema = createInsertSchema(customers, {
  name: (schema) =>
    schema
      .trim()
      .min(3, 'Name is required (minimum 3 characters)')
      .max(255, 'Name cannot exceed 255 characters')
      .openapi({
        example: 'John Doe',
      }),
  address: (schema) =>
    schema
      .trim()
      .min(5, 'Address is required (minimum 5 characters)')
      .max(255, 'Address cannot exceed 255 characters')
      .openapi({
        example: '123 Main St, Apt 4B',
      }),
  city: (schema) =>
    schema
      .trim()
      .min(3, 'City is required (minimum 3 characters)')
      .max(100, 'City cannot exceed 100 characters')
      .openapi({
        example: 'Casablanca',
      }),
  phone: (schema) =>
    schema
      .trim()
      .min(1, 'Phone number is required')
      .refine((val) => !val || moroccanPhoneRegex.test(val), 'Phone number is invalid')
      .openapi({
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
    schema
      .trim()
      .min(3, 'Name is required (minimum 3 characters)')
      .max(255, 'Name cannot exceed 255 characters')
      .openapi({
        example: 'John Doe',
      }),
  address: (schema) =>
    schema
      .trim()
      .min(5, 'Address is required (minimum 5 characters)')
      .max(255, 'Address cannot exceed 255 characters')
      .openapi({
        example: '123 Main St, Apt 4B',
      }),
  city: (schema) =>
    schema
      .trim()
      .min(3, 'City is required (minimum 3 characters)')
      .max(100, 'City cannot exceed 100 characters')
      .openapi({
        example: 'Casablanca',
      }),
  phone: (schema) =>
    schema
      .trim()
      .min(1, 'Phone number is required')
      .refine((val) => !val || moroccanPhoneRegex.test(val), 'Phone number is invalid')
      .openapi({
        example: '0612345678',
      }),
}).omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
})

export type TCustomer = z.infer<typeof selectCustomerSchema>

export type TCustomerInsert = z.infer<typeof insertCustomerSchema>

export type TCustomerUpdate = z.infer<typeof updateCustomerSchema>
