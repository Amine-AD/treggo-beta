import { TUser } from '@backend/src/db/schemas/user-schemas'
import { QueryClient } from '@tanstack/react-query'

export interface RouterContext {
  queryClient: QueryClient
  // user is optional because it might not be loaded yet in some routes
  user: TUser | null
}
