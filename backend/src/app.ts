import { logger } from 'hono/logger'
import env from '@/env'
import { createRouter } from '@/lib/create-router'
import type { AppOpenAPI } from '@/lib/types'
import configureOpenAPI from './lib/configure-open-api'
import createApp from './lib/create-app'
import { routes } from './routes'

export function registerRoutes(application: AppOpenAPI) {
  return routes.reduce((acc, route) => acc.route(env.BASE_PATH, route), application)
}

// Create the base app
const app = createApp()

// Add middleware
app.use(logger())

// Configure OpenAPI
configureOpenAPI(app)

//
const appWithRoutes = registerRoutes(app)

//
const clientRoutes = createRouter().route(env.BASE_PATH, appWithRoutes)
export type ApiRoutes = typeof clientRoutes

// Export the app
export default app
