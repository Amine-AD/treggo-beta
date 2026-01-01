import env from '@/env'
import { createRouter } from '@/lib/create-router'
import type { AppOpenAPI } from '@/lib/types'
import authRoutes from './auth/auth.index'
import categoryRoutes from './categories/categories.index'
import customerRoutes from './customers/customers.index'
import orderRoutes from './orders/orders.index'
import productRoutes from './products/products.index'
import userRoutes from './users/users.index'

export const routes = [
  authRoutes,
  userRoutes,
  customerRoutes,
  categoryRoutes,
  productRoutes,
  // orderRoutes,
] as const

export function registerRoutes(application: AppOpenAPI) {
  return routes.reduce((acc, route) => acc.route(env.BASE_PATH, route), application)
}

// Register routes - THIS IS CRUCIAL
export const apiRoutes = registerRoutes(createRouter())

// Export the type for RPC client
export type ApiRoutes = typeof apiRoutes
