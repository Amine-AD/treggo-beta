import type { Context, Next } from 'hono'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import type { PermissionValue } from '@/constants/permissions'
import { USER_ROLES } from '@/db/schema/users'

export const requirePermission = (permissions: PermissionValue[]) => {
  return async (c: Context, next: Next) => {
    const user = c.get('user')

    // super_admin always allowed
    if (user.role === USER_ROLES.ORG_ADMIN) {
      return next()
    }

    const allowed =
      user?.permissions &&
      Array.isArray(user.permissions) &&
      permissions.every((permission) => user.permissions?.includes(permission))

    if (!allowed) {
      return c.json(
        {
          message: MESSAGES.AUTH.FORBIDDEN,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    await next()
  }
}

// export const requirePermission = (permission: PermissionValue) => {
//   return async (c: Context, next: Next) => {
//     const user = c.get('user')

//     // super_admin always allowed
//     if (user.role === USER_ROLES.ORG_ADMIN) {
//       return next()
//     }

//     const allowed =
//       user?.permissions && Array.isArray(user.permissions) && user.permissions.includes(permission)

//     if (!allowed) {
//       return c.json(
//         {
//           message: MESSAGES.AUTH.FORBIDDEN,
//           success: false,
//         },
//         HttpStatusCodes.FORBIDDEN
//       )
//     }

//     await next()
//   }
// }
