export const USER_ROLES = {
  ORG_OWNER: 'org_owner',
  ORG_ADMIN: 'org_admin',
  ORG_SALE: 'org_sale',
  ORG_DELIVERY: 'org_delivery',
} as const

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES]

export const USER_ROLES_WITHOUT_OWNER = {
  ORG_ADMIN: USER_ROLES.ORG_ADMIN,
  ORG_SALE: USER_ROLES.ORG_SALE,
  ORG_DELIVERY: USER_ROLES.ORG_DELIVERY,
} as const
