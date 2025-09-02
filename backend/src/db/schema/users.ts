import { relations } from 'drizzle-orm'
import { type AnySQLiteColumn, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { z } from 'zod'
import { categories } from '@/db/schema/categories'
import { customers } from '@/db/schema/customers'
// import { inventories } from '@/db/schema/inventories'
import { products } from '@/db/schema/products'
// import { warehouses } from '@/db/schema/warehouses'
import { orders } from './orders'

// User roles enum for type safety
export const USER_ROLES = {
  ORG_OWNER: 'org_owner',
  ORG_ADMIN: 'org_admin',
  ORG_SALE: 'org_sale',
  ORG_DELIVERY: 'org_delivery',
} as const

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES]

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
    role: text('role', {
      enum: Object.values(USER_ROLES) as [UserRole, ...UserRole[]],
    }).default(USER_ROLES.ORG_ADMIN),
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
export const selectUserSchema = createSelectSchema(users).omit({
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
    ),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters long')
    .max(64, 'Password must be at most 64 characters long'),
})

// User creation schema
export const createUserSchema = createInsertSchema(users, {
  name: (schema) => schema.min(1, 'Name is required').max(255, 'Name is too long'),
  email: (schema) => schema.regex(emailRegex, 'Invalid email address').optional(),
  phoneNumber: (schema) =>
    schema.regex(moroccanPhoneRegex, 'Phone number must be a valid Moroccan number').optional(),
})
  .omit({
    id: true,
    isOwner: true,
    role: true,
    permissions: true,
    password: true,
    isPasswordTemp: true,
    lastLoginAt: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({
    // Add your custom role validation
    role: z.string().refine((val) => Object.values(USER_ROLES).includes(val as UserRole), {
      message: 'Invalid user role',
    }),
  })
  .check((ctx) => {
    const { email, phoneNumber, createdBy } = ctx.value
    const role = ctx.value.role as (typeof USER_ROLES)[keyof typeof USER_ROLES]

    if (!(email || phoneNumber)) {
      ctx.issues.push({
        code: 'custom',
        path: ['identifier'],
        message: 'At least one of email and phone number must be provided',
        input: ctx.value,
      })
    }

    if (role !== USER_ROLES.ORG_OWNER && (createdBy === undefined || createdBy === null)) {
      ctx.issues.push({
        code: 'custom',
        path: ['createdBy'],
        message: 'createdBy is required',
        input: ctx.value,
      })
    }
  })

// User update schema
export const updateUserSchema = createUpdateSchema(users).omit({
  id: true,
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
export const updateUserStateSchema = createUpdateSchema(users)
  .pick({
    isActive: true,
  })
  .required()

// User update role schema
export const updateUserRoleSchema = createUpdateSchema(users)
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
