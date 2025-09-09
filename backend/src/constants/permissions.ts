export const USER_ROLES = {
  ORG_OWNER: 'org_owner',
  ORG_ADMIN: 'org_admin',
  ORG_SALE: 'org_sale',
  ORG_DELIVERY: 'org_delivery',
} as const

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES]

export const PERMISSIONS = {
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
  WAREHOUSES: {
    CREATE: 'create:warehouses',
    VIEW: 'view:warehouses',
    VIEW_OWN: 'view:warehouses:own',
    UPDATE: 'update:warehouses',
    UPDATE_OWN: 'update:warehouses:own',
    DELETE: 'delete:warehouses',
    DELETE_OWN: 'delete:warehouses:own',
    FILTER: 'filter:warehouses:products',
  },
  CATEGORIES: {
    CREATE: 'create:categories',
    VIEW: 'view:categories',
    VIEW_OWN: 'view:categories:own',
    UPDATE: 'update:categories',
    UPDATE_OWN: 'update:categories:own',
    DELETE: 'delete:categories',
    DELETE_OWN: 'delete:categories:own',
    FILTER: 'filter:categories:products',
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
    DELETE: 'delete:orders',
    DELETE_OWN: 'delete:orders:own',
    UPDATE_STATE: 'update:orders:state',
  },
  CUSTOMERS: {
    CREATE: 'create:customers',
    VIEW: 'view:customers',
    VIEW_OWN: 'view:customers:own',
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

export type PermissionValue =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS][keyof (typeof PERMISSIONS)[keyof typeof PERMISSIONS]]

// Default permissions for each role - these get saved to user.permissions field
export const DEFAULT_ROLE_PERMISSIONS: Record<string, PermissionValue[]> = {
  [USER_ROLES.ORG_OWNER]: [
    // Super admin gets all permissions
    ...Object.values(PERMISSIONS.WAREHOUSES),
    ...Object.values(PERMISSIONS.CATEGORIES),
    ...Object.values(PERMISSIONS.PRODUCTS),
    ...Object.values(PERMISSIONS.ORDERS),
    ...Object.values(PERMISSIONS.CUSTOMERS),
    ...Object.values(PERMISSIONS.USERS),
  ] as PermissionValue[],

  [USER_ROLES.ORG_ADMIN]: [
    // Warehouse management
    PERMISSIONS.WAREHOUSES.CREATE,
    PERMISSIONS.WAREHOUSES.VIEW,
    PERMISSIONS.WAREHOUSES.UPDATE,
    PERMISSIONS.WAREHOUSES.DELETE,

    // Categories
    PERMISSIONS.CATEGORIES.CREATE,
    PERMISSIONS.CATEGORIES.VIEW,
    PERMISSIONS.CATEGORIES.UPDATE,
    PERMISSIONS.CATEGORIES.DELETE,

    // Products
    PERMISSIONS.PRODUCTS.CREATE,
    PERMISSIONS.PRODUCTS.VIEW,
    PERMISSIONS.PRODUCTS.UPDATE,
    PERMISSIONS.PRODUCTS.DELETE,

    // Orders
    PERMISSIONS.ORDERS.CREATE,
    PERMISSIONS.ORDERS.VIEW,
    PERMISSIONS.ORDERS.UPDATE,
    PERMISSIONS.ORDERS.DELETE,

    // Customers
    PERMISSIONS.CUSTOMERS.CREATE,
    PERMISSIONS.CUSTOMERS.VIEW,
    PERMISSIONS.CUSTOMERS.UPDATE,
    PERMISSIONS.CUSTOMERS.DELETE,

    // Users (limited)
    PERMISSIONS.USERS.VIEW,
    PERMISSIONS.USERS.CREATE,
    PERMISSIONS.USERS.UPDATE,
  ] as PermissionValue[],

  [USER_ROLES.ORG_SALE]: [
    // Categories
    PERMISSIONS.CATEGORIES.FILTER,

    // Warehouses
    PERMISSIONS.WAREHOUSES.FILTER,

    // Products
    PERMISSIONS.PRODUCTS.VIEW,

    // Orders
    PERMISSIONS.ORDERS.CREATE,
    PERMISSIONS.ORDERS.VIEW_OWN,
    PERMISSIONS.ORDERS.UPDATE_OWN,

    // Customers
    PERMISSIONS.CUSTOMERS.VIEW,
  ] as PermissionValue[],

  [USER_ROLES.ORG_DELIVERY]: [
    // Orders
    PERMISSIONS.ORDERS.VIEW,
    PERMISSIONS.ORDERS.UPDATE_STATE,
  ] as PermissionValue[],
}
