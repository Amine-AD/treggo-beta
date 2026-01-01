import { z } from '@hono/zod-openapi'

export const emailRegex = /^\S+@\S+\.\S+$/
export const moroccanPhoneRegex = /^06\d{8}$/
export const priceRegex = /^\d+(\.\d{1,2})?$/

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .refine((val) => val.length >= 1, 'Identifier is required')
    .refine(
      (val) => val.length === 0 || emailRegex.test(val) || moroccanPhoneRegex.test(val),
      'Please enter a valid email address or phone number'
    )
    .openapi({
      example: 'carousel.warehouse@gmail.com',
    }),
  password: z
    .string()
    .refine((val) => val.length >= 1, 'Password is required')
    .refine(
      (val) => val.length === 0 || val.length >= 8,
      'Password must be at least 8 characters long'
    )
    .max(64, 'Password must be at most 64 characters long')
    .openapi({
      example: '12345678',
    }),
})

export const IdParamsSchema = z.object({
  id: z.coerce
    .number()
    .int('ID must be an integer')
    .positive('ID must be positive')
    .openapi({
      param: {
        name: 'id',
        in: 'path',
        required: true,
      },
      required: ['id'],
      example: '42',
    }),
})

export const baseQuerySchema = z.object({
  pageSize: z.coerce.number(),
  page: z.coerce.number(),
  search: z.string().optional(),
})

export const querySchema = baseQuerySchema
  .extend({
    pageSize: baseQuerySchema.shape.pageSize.default(10),
    page: baseQuerySchema.shape.page.default(1),
  })
  .strict()

export const frontendQuerySchema = baseQuerySchema.extend({
  pageSize: baseQuerySchema.shape.pageSize.optional().catch(10),
  page: baseQuerySchema.shape.page.optional().catch(1),
})

export type FrontendQuerySchema = z.infer<typeof frontendQuerySchema>

export const paginationSchema = z.object({
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
  totalPages: z.number(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
})
