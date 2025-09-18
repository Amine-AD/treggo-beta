import { createRoute, z } from '@hono/zod-openapi'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import {
  insertCategorySchema,
  selectCategorySchema,
  updateCategorySchema,
} from '@/db/schema/categories'
import { IdParamsSchema, paginationSchema, querySchema } from '@/helper/schema-validation'
import createErrorSchema from '@/lib/create-error-schema'
import createMessageObjectSchema from '@/lib/create-message-object'
import jsonContent from '@/lib/json-content'
import jsonContentOneOf from '@/lib/json-content-one-of'
import jsonContentRequired from '@/lib/json-content-required'
import authMiddleware from '@/middlewares/auth.middleware'
import { requirePermission } from '@/middlewares/permissions.middleware'

export const list = createRoute({
  tags: ['Categories'],
  method: 'get',
  path: '/categories',
  request: {
    query: querySchema,
  },
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.CATEGORIES.VIEW, PERMISSIONS.CATEGORIES.VIEW_OWN]),
  ],
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.object({
        data: z.array(selectCategorySchema),
        pagination: paginationSchema,
      }),
      DESCRIPTIONS.CATEGORY.LIST_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST, false),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const create = createRoute({
  tags: ['Categories'],
  method: 'post',
  path: '/categories',
  middleware: [...authMiddleware, requirePermission([PERMISSIONS.CATEGORIES.CREATE])],
  request: {
    body: jsonContentRequired(insertCategorySchema, DESCRIPTIONS.COMMON.CREATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectCategorySchema, DESCRIPTIONS.CATEGORY.CREATE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertCategorySchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createMessageObjectSchema(MESSAGES.CATEGORY.ALREADY_EXISTS, false),
      DESCRIPTIONS.CATEGORY.ALREADY_EXISTS
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const getOne = createRoute({
  tags: ['Categories'],
  method: 'get',
  path: '/categories/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.CATEGORIES.VIEW, PERMISSIONS.CATEGORIES.VIEW_OWN]),
  ],
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectCategorySchema, DESCRIPTIONS.CATEGORY.GET_ONE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      DESCRIPTIONS.CATEGORY.INVALID_ID
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createMessageObjectSchema(MESSAGES.CATEGORY.NOT_FOUND, false),
      DESCRIPTIONS.CATEGORY.NOT_FOUND
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const update = createRoute({
  tags: ['Categories'],
  method: 'put',
  path: '/categories/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.CATEGORIES.UPDATE, PERMISSIONS.CATEGORIES.UPDATE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(updateCategorySchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectCategorySchema, DESCRIPTIONS.CATEGORY.UPDATE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContentOneOf(
      [createErrorSchema(updateCategorySchema), createErrorSchema(IdParamsSchema)],
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createMessageObjectSchema(MESSAGES.CATEGORY.NOT_FOUND, false),
      DESCRIPTIONS.CATEGORY.NOT_FOUND
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createMessageObjectSchema(MESSAGES.CATEGORY.ALREADY_EXISTS, false),
      DESCRIPTIONS.CATEGORY.ALREADY_EXISTS
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const remove = createRoute({
  tags: ['Categories'],
  method: 'delete',
  path: '/categories/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.CATEGORIES.DELETE, PERMISSIONS.CATEGORIES.DELETE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      createMessageObjectSchema(MESSAGES.CATEGORY.DELETE_SUCCESS, true),
      DESCRIPTIONS.CATEGORY.DELETE_SUCCESS
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      DESCRIPTIONS.CATEGORY.INVALID_ID
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createMessageObjectSchema(MESSAGES.CATEGORY.NOT_FOUND, false),
      DESCRIPTIONS.CATEGORY.NOT_FOUND
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export type ListRoute = typeof list
export type CreateRoute = typeof create
export type GetOneRoute = typeof getOne
export type UpdateRoute = typeof update
export type RemoveRoute = typeof remove
