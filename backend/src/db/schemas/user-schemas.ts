import { z } from '@hono/zod-openapi'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { USER_ROLES, USER_ROLES_WITHOUT_OWNER } from '../../constants/roles'
import { emailRegex, moroccanPhoneRegex } from '../../helper/schema-validation'
import { users } from '../schema/users'

// Zod schemas for validation
export const selectUserSchema = createSelectSchema(users, {
  id: (schema) => schema.openapi({ example: 1 }),
  name: (schema) => schema.openapi({ example: 'John Doe' }),
  email: (schema) => schema.openapi({ example: 'john.doe@example.com' }),
  phoneNumber: (schema) => schema.openapi({ example: '0612345678' }),
  isPasswordTemp: (schema) => schema.openapi({ example: true }),
  isActive: (schema) => schema.openapi({ example: true }),
  createdBy: (schema) => schema.openapi({ example: 1 }),
  lastLoginAt: (schema) =>
    schema
      .transform((val) => (val ? new Date(val).toISOString() : null))
      .openapi({ example: new Date().toISOString() }),
  role: (schema) => schema.pipe(z.enum(USER_ROLES)).openapi({ example: USER_ROLES.ORG_ADMIN }),
  permissions: (schema) => schema.openapi({ example: [] }),
  isOwner: (schema) => schema.openapi({ example: false }),
  createdAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) =>
    schema
      .transform((val) => new Date(val).toISOString())
      .openapi({ example: new Date().toISOString() }),
}).omit({
  password: true,
})

// User creation schema
export const insertUserSchema = createInsertSchema(users, {
  name: (schema) =>
    schema
      .trim()
      .min(3, 'Name is required (minimum 3 characters)')
      .max(255, 'Name cannot exceed 255 characters')
      .openapi({
        example: 'John Doe',
      }),
  role: (schema) =>
    schema
      .trim()
      .min(1, 'Role is required')
      .refine(
        (val) =>
          !val ||
          Object.values(USER_ROLES_WITHOUT_OWNER).includes(
            val as (typeof USER_ROLES_WITHOUT_OWNER)[keyof typeof USER_ROLES_WITHOUT_OWNER]
          ),
        `Role must be one of: ${Object.values(USER_ROLES_WITHOUT_OWNER).join(', ')}`
      )
      .openapi({
        example: USER_ROLES_WITHOUT_OWNER.ORG_ADMIN,
      }),
  email: (schema) =>
    schema
      .trim()
      .transform((val) => (val === '' ? null : val))
      .openapi({
        example: 'john.doe@gmail.com',
      }),
  phoneNumber: (schema) =>
    schema
      .trim()
      .transform((val) => (val === '' ? null : val))
      .openapi({
        example: '0634239847',
      }),
})
  .omit({
    id: true,
    createdBy: true,
    isOwner: true,
    permissions: true,
    password: true,
    isPasswordTemp: true,
    isActive: true,
    lastLoginAt: true,
    createdAt: true,
    updatedAt: true,
  })
  .check((ctx) => {
    const { email, phoneNumber } = ctx.value

    const hasEmail = email !== null && email !== undefined && email.length > 0
    const hasPhone = phoneNumber !== null && phoneNumber !== undefined && phoneNumber.length > 0

    if (!(hasEmail || hasPhone)) {
      // At least one must be provided
      ctx.issues.push({
        path: ['email'],
        code: 'custom',
        message: 'Email is required',
        input: ctx.value,
      })
      ctx.issues.push({
        path: ['phoneNumber'],
        code: 'custom',
        message: 'Phone number is required',
        input: ctx.value,
      })
      return // Don't validate format if both are missing
    }

    if (hasEmail && !emailRegex.test(email)) {
      // Validate email format if provided
      ctx.issues.push({
        path: ['email'],
        code: 'custom',
        message: 'Please enter a valid email address',
        input: ctx.value,
      })
    }

    if (hasPhone && !moroccanPhoneRegex.test(phoneNumber)) {
      // Validate phone format if provided
      ctx.issues.push({
        path: ['phoneNumber'],
        code: 'custom',
        message: 'Please enter a valid Moroccan phone number',
        input: ctx.value,
      })
    }
  })

// User update schema
export const updateUserSchema = createUpdateSchema(users, {
  name: (schema) =>
    schema
      .trim()
      .min(3, 'Name is required (minimum 3 characters)')
      .max(255, 'Name cannot exceed 255 characters')
      .openapi({
        example: 'John Doe',
      }),
  email: (schema) =>
    schema
      .trim()
      .transform((val) => (val === '' ? null : val))
      .openapi({
        example: 'john.doe@gmail.com',
      }),
  phoneNumber: (schema) =>
    schema
      .trim()
      .transform((val) => (val === '' ? null : val))
      .openapi({
        example: '0634239847',
      }),
})
  .omit({
    id: true,
    createdBy: true,
    isOwner: true,
    role: true,
    permissions: true,
    password: true,
    isPasswordTemp: true,
    isActive: true,
    lastLoginAt: true,
    createdAt: true,
    updatedAt: true,
  })
  .check((ctx) => {
    const { email, phoneNumber } = ctx.value

    const hasEmail = email !== null && email !== undefined && email.length > 0
    const hasPhone = phoneNumber !== null && phoneNumber !== undefined && phoneNumber.length > 0

    if (!(hasEmail || hasPhone)) {
      // At least one must be provided
      ctx.issues.push({
        path: ['email'],
        code: 'custom',
        message: 'Email is required',
        input: ctx.value,
      })
      ctx.issues.push({
        path: ['phoneNumber'],
        code: 'custom',
        message: 'Phone number is required',
        input: ctx.value,
      })
      return // Don't validate format if both are missing
    }

    if (hasEmail && !emailRegex.test(email)) {
      // Validate email format if provided
      ctx.issues.push({
        path: ['email'],
        code: 'custom',
        message: 'Please enter a valid email address',
        input: ctx.value,
      })
    }

    if (hasPhone && !moroccanPhoneRegex.test(phoneNumber)) {
      // Validate phone format if provided
      ctx.issues.push({
        path: ['phoneNumber'],
        code: 'custom',
        message: 'Please enter a valid Moroccan phone number',
        input: ctx.value,
      })
    }
  })

// User update role schema
export const updateUserStateSchema = createUpdateSchema(users, {
  isActive: (schema) => schema.openapi({ example: true }),
})
  .pick({
    isActive: true,
  })
  .required()

// User update role schema
export const updateUserRoleSchema = createUpdateSchema(users, {
  role: (schema) =>
    schema
      .trim()
      .min(1, 'Role is required')
      .refine(
        (val) =>
          !val ||
          Object.values(USER_ROLES_WITHOUT_OWNER).includes(
            val as (typeof USER_ROLES_WITHOUT_OWNER)[keyof typeof USER_ROLES_WITHOUT_OWNER]
          ),
        `Role must be one of: ${Object.values(USER_ROLES_WITHOUT_OWNER).join(', ')}`
      )
      .openapi({ example: USER_ROLES_WITHOUT_OWNER.ORG_ADMIN }),
})
  .pick({
    role: true,
  })
  .required()

// User update permissions schema
export const updateUserPermissionsSchema = createUpdateSchema(users)
  .pick({
    permissions: true,
  })
  .required()

export type TUser = z.infer<typeof selectUserSchema>

export const insertUserSchemaTyped = insertUserSchema.extend({
  role: z.enum(USER_ROLES_WITHOUT_OWNER),
})

export type TUserInsert = z.infer<typeof insertUserSchemaTyped>

export type TUserUpdate = z.infer<typeof updateUserSchema>
