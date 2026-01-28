import { PermissionValue } from '@backend/src/constants/permissions'
import React from 'react'
import { useAuth } from '@/hooks/use-auth'

type PermissionGateProps = {
  permission: PermissionValue | PermissionValue[]
  requireAll?: boolean
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function Can({
  permission,
  requireAll = false,
  children,
  fallback = null,
}: PermissionGateProps) {
  const { user } = useAuth()
  const userPermissions = user?.permissions ?? []

  // Ensure we are working with an array for consistent logic
  const requiredPermissions = Array.isArray(permission) ? permission : [permission]

  const hasAccess = requireAll
    ? requiredPermissions.every(p => userPermissions.includes(p))
    : requiredPermissions.some(p => userPermissions.includes(p))

  if (!hasAccess) return <>{fallback}</>

  return <>{children}</>
}
