import { relations } from 'drizzle-orm'
import { type AnySQLiteColumn, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { z } from 'zod'
import { USER_ROLES } from '@/constants/permissions'
import { categories } from '@/db/schema/categories'
import { customers } from '@/db/schema/customers'
// import { inventories } from '@/db/schema/inventories'
import { products } from '@/db/schema/products'
// import { warehouses } from '@/db/schema/warehouses'
import { orders } from './orders'

// Users table - simplified
export const users = sqliteTable(
  'users',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    email: text('email').unique(),
    phoneNumber: text('phone_number').unique(),

    // Authentication
    password: text('password').notNull(),
    isPasswordTemp: integer('is_password_temp', { mode: 'boolean' }).default(true).notNull(),

    // Status
    isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),

    // Tracking
    createdBy: integer('created_by').references((): AnySQLiteColumn => users.id),
    lastLoginAt: integer('last_login_at', { mode: 'timestamp' }),

    // Role && Permissions
    role: text('role').notNull(),
    permissions: text('permissions', { mode: 'json' }).notNull().$type<string[]>(),

    isOwner: integer('is_owner', { mode: 'boolean' }).default(false).notNull(),

    // Timestamps
    createdAt: integer('created_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date())
      .notNull(),
  },
  (table) => [
    // Helpful indexes
    index('users_role_idx').on(table.role),
    index('users_created_by_idx').on(table.createdBy),
  ]
)

// Password reset tokens - simplified
export const passwordResetTokens = sqliteTable(
  'password_reset_tokens',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: text('token').notNull().unique(),
    expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .notNull(),
  },
  (table) => [index('password_reset_tokens_token_idx').on(table.token)]
)

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  createdBy: one(users, {
    fields: [users.createdBy],
    references: [users.id],
    relationName: 'createdBy',
  }),
  passwordResetTokens: many(passwordResetTokens),
  // warehouses: many(warehouses),
  categories: many(categories),
  customers: many(customers),
  products: many(products),
  // inventories: many(inventories),
  orders: many(orders),
}))

export const passwordResetTokensRelations = relations(passwordResetTokens, ({ one }) => ({
  user: one(users, {
    fields: [passwordResetTokens.userId],
    references: [users.id],
  }),
}))

// Zod schemas for validation
export const selectUserSchema = createSelectSchema(users, {
  id: (schema) => schema.openapi({ example: 1 }),
  name: (schema) => schema.openapi({ example: 'John Doe' }),
  email: (schema) => schema.openapi({ example: 'john.doe@example.com' }),
  phoneNumber: (schema) => schema.openapi({ example: '0612345678' }),
  isPasswordTemp: (schema) => schema.openapi({ example: true }),
  isActive: (schema) => schema.openapi({ example: true }),
  createdBy: (schema) => schema.openapi({ example: 1 }),
  lastLoginAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
  role: (schema) => schema.openapi({ example: 'org_admin' }),
  permissions: (schema) => schema.openapi({ example: [] }),
  isOwner: (schema) => schema.openapi({ example: false }),
  createdAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
  updatedAt: (schema) => schema.openapi({ example: new Date().toISOString() }),
}).omit({
  password: true,
})

const emailRegex = /^\S+@\S+\.\S+$/
const moroccanPhoneRegex = /^06\d{8}$/

export const loginSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Identifier is required')
    .refine(
      (value) => emailRegex.test(value) || moroccanPhoneRegex.test(value),
      'Identifier must be a valid email address or phone number'
    )
    .openapi({
      example: 'carousel.warehouse@gmail.com',
    }),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters long')
    .max(64, 'Password must be at most 64 characters long')
    .openapi({
      example: '12345678',
    }),
})

// User creation schema
export const createUserSchema = createInsertSchema(users, {
  name: (schema) =>
    schema.min(3, 'Name is too short').max(255, 'Name is too long').openapi({
      example: 'John Doe',
    }),
  role: (schema) =>
    schema
      .refine(
        (val) =>
          val !== USER_ROLES.ORG_OWNER &&
          Object.values(USER_ROLES).includes(val as (typeof USER_ROLES)[keyof typeof USER_ROLES]),
        'Invalid role'
      )
      .openapi({
        example: 'org_admin',
      }),
  email: (schema) =>
    schema.regex(emailRegex, 'Invalid email address').optional().openapi({
      example: 'john.doe@example.com',
    }),
  phoneNumber: (schema) =>
    schema.regex(moroccanPhoneRegex, 'Invalid phone number').optional().openapi({
      example: '0612345464',
    }),
})
  .omit({
    id: true,
    createdBy: true,
    isOwner: true,
    permissions: true,
    password: true,
    isPasswordTemp: true,
    lastLoginAt: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
  })
  .check((ctx) => {
    const { email, phoneNumber } = ctx.value

    if (!(email || phoneNumber)) {
      ctx.issues.push({
        code: 'custom',
        path: ['identifier'],
        message: 'At least one of email and phone number must be provided',
        input: ctx.value,
      })
    }
  })

// User update schema
export const updateUserSchema = createUpdateSchema(users, {
  name: (schema) =>
    schema.min(3, 'Name is too short').max(255, 'Name is too long').openapi({
      example: 'John Doe',
    }),
  email: (schema) =>
    schema.regex(emailRegex, 'Invalid email address').optional().openapi({
      example: 'john.doe@example.com',
    }),
  phoneNumber: (schema) =>
    schema.regex(moroccanPhoneRegex, 'Invalid phone number').optional().openapi({
      example: '0612345464',
    }),
}).omit({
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
      .refine(
        (val) =>
          val !== USER_ROLES.ORG_OWNER &&
          Object.values(USER_ROLES).includes(val as (typeof USER_ROLES)[keyof typeof USER_ROLES]),
        'Invalid role'
      )
      .openapi({ example: 'org_admin' }),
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

// // Password change schema - using createInsertSchema
// export const rawPasswordSchema = createInsertSchema(users)
//   .pick({ password: true })
//   .extend({
//     currentPassword: z.string().min(1, 'Current password is required'),
//     newPassword: z
//       .string()
//       .min(8, 'Password must be at least 8 characters')
//       .regex(
//         /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
//         'Password must contain at least one uppercase letter, one lowercase letter, and one number'
//       ),
//     confirmPassword: z.string(),
//   })
//   .omit({ password: true })

// // Apply superRefine on a separate schema
// export const changePasswordSchema = rawPasswordSchema.superRefine((data, ctx) => {
//   if (data.newPassword !== data.confirmPassword) {
//     ctx.addIssue({
//       path: ['confirmPassword'],
//       code: 'custom',
//       message: "Passwords don't match",
//     })
//   }
// })

// // Password reset schema - using createInsertSchema
// export const resetPasswordSchema = createInsertSchema(users)
//   .pick({ password: true })
//   .extend({
//     token: z.string().min(1, 'Reset token is required'),
//     newPassword: z
//       .string()
//       .min(8, 'Password must be at least 8 characters')
//       .regex(
//         /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
//         'Password must contain at least one uppercase letter, one lowercase letter, and one number'
//       ),
//   })
//   .omit({ password: true })
