import { createRouter } from '@/lib/create-router'

import * as handlers from './users.handlers'
import * as routes from './users.routes'

const userRoutes = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.create, handlers.create)
  .openapi(routes.getOne, handlers.getOne)
  .openapi(routes.update, handlers.update)
  .openapi(routes.updateRole, handlers.updateRole)
  .openapi(routes.remove, handlers.remove)

export default userRoutes
