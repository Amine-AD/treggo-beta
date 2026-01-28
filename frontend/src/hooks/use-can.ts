import { PermissionValue } from '@backend/src/constants/permissions'
import { useMemo } from 'react'
import { useAuth } from '@/hooks/use-auth'

export function useCan() {
  const { user } = useAuth()
  const userPermissions = user?.permissions ?? []

  const can = useMemo(() => {
    return (permission: PermissionValue | PermissionValue[], requireAll = false): boolean => {
      // If no user, no permissions
      if (!user) return false

      const requiredPermissions = Array.isArray(permission) ? permission : [permission]

      if (requireAll) {
        return requiredPermissions.every(p => userPermissions.includes(p))
      }

      // Default: OR logic (at least one)
      return requiredPermissions.some(p => userPermissions.includes(p))
    }
  }, [user, userPermissions])

  return { can }
}
