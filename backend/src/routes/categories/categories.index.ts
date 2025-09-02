import { createRouter } from '@/lib/create-router'

import * as handlers from './categories.handlers'
import * as routes from './categories.routes'

const categoryRoutes = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.create, handlers.create)
  .openapi(routes.getOne, handlers.getOne)
  .openapi(routes.update, handlers.update)
  .openapi(routes.remove, handlers.remove)

export default categoryRoutes
