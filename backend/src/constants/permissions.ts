import { USER_ROLES } from './roles'

export const PERMISSIONS = {
  DASHBOARD: {
    VIEW: 'view:dashboard',
  },
  USERS: {
    CREATE: 'create:users',
    VIEW: 'view:users',
    VIEW_OWN: 'view:users:own',
    UPDATE: 'update:users',
    UPDATE_OWN: 'update:users:own',
    DELETE: 'delete:users',
    DELETE_OWN: 'delete:users:own',
    UPDATE_STATE: 'update:users:state',
    UPDATE_ROLE: 'update:users:role',
    UPDATE_PERMISSIONS: 'update:users:permissions',
  },
  CATEGORIES: {
    CREATE: 'create:categories',
    VIEW: 'view:categories',
    VIEW_OWN: 'view:categories:own',
    SEARCH: 'search:categories',
    UPDATE: 'update:categories',
    UPDATE_OWN: 'update:categories:own',
    DELETE: 'delete:categories',
    DELETE_OWN: 'delete:categories:own',
  },
  PRODUCTS: {
    CREATE: 'create:products',
    VIEW: 'view:products',
    VIEW_OWN: 'view:products:own',
    UPDATE: 'update:products',
    UPDATE_OWN: 'update:products:own',
    DELETE: 'delete:products',
    DELETE_OWN: 'delete:products:own',
  },
  ORDERS: {
    CREATE: 'create:orders',
    VIEW: 'view:orders',
    VIEW_OWN: 'view:orders:own',
    UPDATE: 'update:orders',
    UPDATE_OWN: 'update:orders:own',
    UPDATE_STATE: 'update:orders:state',
    DELETE: 'delete:orders',
    DELETE_OWN: 'delete:orders:own',
  },
  CUSTOMERS: {
    CREATE: 'create:customers',
    VIEW: 'view:customers',
    VIEW_OWN: 'view:customers:own',
    SEARCH: 'search:customers',
    UPDATE: 'update:customers',
    UPDATE_OWN: 'update:customers:own',
    DELETE: 'delete:customers',
    DELETE_OWN: 'delete:customers:own',
  },
} as const

export type PermissionKey = keyof typeof PERMISSIONS extends infer K
  ? K extends keyof typeof PERMISSIONS
    ? keyof (typeof PERMISSIONS)[K]
    : never
  : never

// export type PermissionValue =
//   (typeof PERMISSIONS)[keyof typeof PERMISSIONS][keyof (typeof PERMISSIONS)[keyof typeof PERMISSIONS]]

export type PermissionValue = {
  [K in keyof typeof PERMISSIONS]: (typeof PERMISSIONS)[K][keyof (typeof PERMISSIONS)[K]]
}[keyof typeof PERMISSIONS]

export const ALL_PERMISSIONS: PermissionValue[] = Object.values(PERMISSIONS).flatMap(
  (modulePermissions) => Object.values(modulePermissions)
)

// Default permissions for each role - these get saved to user.permissions field
export const DEFAULT_ROLE_PERMISSIONS: Record<string, PermissionValue[]> = {
  [USER_ROLES.ORG_OWNER]: [
    // Super admin gets all permissions
    ...Object.values(PERMISSIONS.CATEGORIES),
    ...Object.values(PERMISSIONS.PRODUCTS),
    ...Object.values(PERMISSIONS.ORDERS),
    ...Object.values(PERMISSIONS.CUSTOMERS),
    ...Object.values(PERMISSIONS.USERS),
    ...Object.values(PERMISSIONS.DASHBOARD),
  ] as PermissionValue[],

  [USER_ROLES.ORG_ADMIN]: [
    // Categories
    ...Object.values(PERMISSIONS.CATEGORIES),

    // Products
    ...Object.values(PERMISSIONS.PRODUCTS),

    // Orders
    ...Object.values(PERMISSIONS.ORDERS),

    // Customers
    ...Object.values(PERMISSIONS.CUSTOMERS),

    // Dashboard
    ...Object.values(PERMISSIONS.DASHBOARD),

    // Users (limited)
    PERMISSIONS.USERS.VIEW,
    PERMISSIONS.USERS.CREATE,
    PERMISSIONS.USERS.UPDATE,
  ] as PermissionValue[],

  [USER_ROLES.ORG_SALE]: [
    // Categories
    PERMISSIONS.CATEGORIES.SEARCH,

    // Products
    PERMISSIONS.PRODUCTS.VIEW,

    // Orders
    PERMISSIONS.ORDERS.CREATE,
    PERMISSIONS.ORDERS.VIEW_OWN,
    PERMISSIONS.ORDERS.UPDATE_OWN,

    // Customers
    PERMISSIONS.CUSTOMERS.SEARCH,
    PERMISSIONS.CUSTOMERS.CREATE,
  ] as PermissionValue[],

  [USER_ROLES.ORG_DELIVERY]: [
    // Orders
    PERMISSIONS.ORDERS.VIEW,
    PERMISSIONS.ORDERS.UPDATE_STATE,
  ] as PermissionValue[],
}
