import { serveStatic } from '@hono/node-server/serve-static'
import { logger } from 'hono/logger'
import env from '@/env'
// import { createRouter } from '@/lib/create-router'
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

// Register routes - THIS IS CRUCIAL
const appWithRoutes = registerRoutes(app)

// Create client routes for type inference
// const clientRoutes = createRouter().route(env.BASE_PATH, appWithRoutes)

// Export the type for RPC client
export type ApiRoutes = typeof appWithRoutes

app.use('*', serveStatic({ root: './frontend/dist' }))
app.use('*', serveStatic({ root: './frontend/dist/index.html' }))

// Export the app with routes (not the base app)
export default app
