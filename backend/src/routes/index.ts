// import { BASE_PATH } from '@/lib/constants'
// import { createRouter } from '@/lib/create-router'
// import type { AppOpenAPI } from '@/lib/types'
import authRoutes from './auth/auth.index'
import categoryRoutes from './categories/categories.index'
import customerRoutes from './customers/customers.index'
// import inventoryRoutes from './inventories/inventories.index'
import orderRoutes from './orders/orders.index'
import productRoutes from './products/products.index'
import userRoutes from './users/users.index'
// import warehouseRoutes from './warehouses/warehouses.index'

export const routes = [
  authRoutes,
  userRoutes,
  customerRoutes,
  categoryRoutes,
  productRoutes,
  orderRoutes,
] as const

// const LEADING_SLASH_REGEX = /^\//

// function registerRoutes(app: AppOpenAPI) {
//   // return routes.reduce((acc, route) => {
//   //   // Remove the leading slash from BASE_PATH since route() will add it
//   //   const base = BASE_PATH.replace(LEADING_SLASH_REGEX, '')
//   //   acc.route(base, route)
//   //   return acc
//   // }, application)
//   const base = BASE_PATH.replace(LEADING_SLASH_REGEX, '')
//   return app.route(base, authRoutes)
// }

// // export function registerRoutes(app: AppOpenAPI) {
// //   // for (const route of routes) {
// //   //   app.route('/', route)
// //   // }
// //   // return routes.reduce((acc, route) => acc.route('/api', route), app)
// //   return app.route('/', authRoutes)
// // }

// const Router = registerRoutes(createRouter())

// // The types work correctly even if they don't display the full path
// export const router = Router
// export type ApiRoutes = typeof Router
