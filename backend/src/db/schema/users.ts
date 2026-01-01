import { relations } from 'drizzle-orm'
import { type AnySQLiteColumn, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { categories } from './categories'
import { customers } from './customers'
import { orders } from './orders'
import { products } from './products'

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
  categories: many(categories),
  customers: many(customers),
  products: many(products),
  orders: many(orders),
}))

export const passwordResetTokensRelations = relations(passwordResetTokens, ({ one }) => ({
  user: one(users, {
    fields: [passwordResetTokens.userId],
    references: [users.id],
  }),
}))
