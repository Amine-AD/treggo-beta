import { serveStatic } from '@hono/node-server/serve-static'
import { registerRoutes } from '@/routes'
import configureOpenAPI from './lib/configure-open-api'
import createApp from './lib/create-app'

// Create the base app
const app = registerRoutes(createApp())

// Configure OpenAPI
configureOpenAPI(app)

app.get('*', serveStatic({ root: './frontend/dist' }))
app.get('*', serveStatic({ root: './frontend/dist/index.html' }))

// Register routes - THIS IS CRUCIAL
// const apiRoutes = registerRoutes(app)

// // Export the type for RPC client
// export type ApiRoutess = typeof apiRoutes

// Export the app with routes (not the base app)
export default app
