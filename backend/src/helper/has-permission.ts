// Check if user has a specific permission

export function hasPermission(userPermissions: string[], requiredPermission: string): boolean {
  if (!(userPermissions && Array.isArray(userPermissions))) {
    return false
  }

  if (!requiredPermission || typeof requiredPermission !== 'string') {
    return false
  }

  // Direct permission match
  if (userPermissions.includes(requiredPermission)) {
    return true
  }

  // Check for wildcard permissions (e.g., "categories:*" grants all category permissions)
  const [resource, _] = requiredPermission.split(':')
  if (resource && userPermissions.includes(`${resource}:*`)) {
    return true
  }

  // Check for super admin permission (grants everything)
  if (userPermissions.includes('*') || userPermissions.includes('admin:*')) {
    return true
  }

  return false
}

// Check if user has any of the specified permissions
export function hasAnyPermission(
  userPermissions: string[],
  requiredPermissions: string[]
): boolean {
  if (!(userPermissions && Array.isArray(userPermissions))) {
    return false
  }

  if (
    !(requiredPermissions && Array.isArray(requiredPermissions)) ||
    requiredPermissions.length === 0
  ) {
    return false
  }

  // Check if user has any of the required permissions
  return requiredPermissions.some((permission) => hasPermission(userPermissions, permission))
}
