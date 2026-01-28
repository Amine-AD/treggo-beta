import { PermissionValue } from '@backend/src/constants/permissions'
import { redirect } from '@tanstack/react-router'
import { RouterContext } from '@/types/routes'

export const guardRoute = (
  permission: PermissionValue | PermissionValue[],
  fallbackRoute?: string
) => {
  return ({ context }: { context: RouterContext }) => {
    const user = context.user

    const requiredPermissions = Array.isArray(permission) ? permission : [permission]

    const hasAccess = requiredPermissions.some(p => user?.permissions?.includes(p))

    if (!hasAccess) {
      throw redirect({ to: fallbackRoute || '/unauthorized' })
    }
  }
}
