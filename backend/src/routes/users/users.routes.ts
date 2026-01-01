import { createRoute, z } from '@hono/zod-openapi'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import {
  insertUserSchemaTyped,
  selectUserSchema,
  updateUserPermissionsSchema,
  updateUserRoleSchema,
  updateUserSchema,
} from '@/db/schemas/user-schemas'
import { IdParamsSchema, paginationSchema, querySchema } from '@/helper/schema-validation'
import createErrorMessageObjectSchema from '@/lib/create-error-message-object'
import createErrorSchema from '@/lib/create-error-schema'
import createSuccessMessageObjectSchema from '@/lib/create-success-message-object'
import jsonContent from '@/lib/json-content'
import jsonContentRequired from '@/lib/json-content-required'
import authMiddleware from '@/middlewares/auth.middleware'
import { requirePermission } from '@/middlewares/permissions.middleware'

export const list = createRoute({
  tags: ['Users'],
  method: 'get',
  path: '/users',
  request: {
    query: querySchema,
  },
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.USERS.VIEW, PERMISSIONS.USERS.VIEW_OWN]),
  ],
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.object({
        data: z.array(selectUserSchema),
        pagination: paginationSchema,
      }),
      DESCRIPTIONS.USER.LIST_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const create = createRoute({
  tags: ['Users'],
  method: 'post',
  path: '/users',
  middleware: [...authMiddleware, requirePermission([PERMISSIONS.USERS.CREATE])],
  request: {
    body: jsonContentRequired(insertUserSchemaTyped, DESCRIPTIONS.COMMON.CREATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectUserSchema, DESCRIPTIONS.USER.CREATE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertUserSchemaTyped),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.USER.ALREADY_EXISTS),
      DESCRIPTIONS.USER.ALREADY_EXISTS
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const getOne = createRoute({
  tags: ['Users'],
  method: 'get',
  path: '/users/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.USERS.VIEW, PERMISSIONS.USERS.VIEW_OWN]),
  ],
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectUserSchema, DESCRIPTIONS.USER.GET_ONE_SUCCESS),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.USER.NOT_FOUND),
      DESCRIPTIONS.USER.NOT_FOUND
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const update = createRoute({
  tags: ['Users'],
  method: 'put',
  path: '/users/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.USERS.UPDATE, PERMISSIONS.USERS.UPDATE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(updateUserSchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectUserSchema, DESCRIPTIONS.USER.UPDATE_SUCCESS),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(updateUserSchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.USER.NOT_FOUND),
      DESCRIPTIONS.USER.NOT_FOUND
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.USER.ALREADY_EXISTS),
      DESCRIPTIONS.USER.ALREADY_EXISTS
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const updateRole = createRoute({
  tags: ['Users'],
  method: 'put',
  path: '/users/{id}/role',
  middleware: [...authMiddleware, requirePermission([PERMISSIONS.USERS.UPDATE_ROLE])],
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(updateUserRoleSchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectUserSchema, DESCRIPTIONS.USER.UPDATE_SUCCESS),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(updateUserRoleSchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.USER.NOT_FOUND),
      DESCRIPTIONS.USER.NOT_FOUND
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const updatePermissions = createRoute({
  tags: ['Users'],
  method: 'put',
  path: '/users/{id}/permissions',
  middleware: [...authMiddleware, requirePermission([PERMISSIONS.USERS.UPDATE_PERMISSIONS])],
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(updateUserPermissionsSchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectUserSchema, DESCRIPTIONS.USER.UPDATE_SUCCESS),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(updateUserPermissionsSchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.USER.NOT_FOUND),
      DESCRIPTIONS.USER.NOT_FOUND
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const remove = createRoute({
  tags: ['Users'],
  method: 'delete',
  path: '/users/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.USERS.DELETE, PERMISSIONS.USERS.DELETE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      createSuccessMessageObjectSchema(MESSAGES.USER.DELETE_SUCCESS),
      DESCRIPTIONS.USER.DELETE_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.USER.NOT_FOUND),
      DESCRIPTIONS.USER.NOT_FOUND
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export type ListRoute = typeof list
export type CreateRoute = typeof create
export type GetOneRoute = typeof getOne
export type UpdateRoute = typeof update
export type UpdateRoleRoute = typeof updateRole
export type UpdatePermissionsRoute = typeof updatePermissions
export type RemoveRoute = typeof remove
