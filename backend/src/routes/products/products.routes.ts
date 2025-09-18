import { createRoute, z } from '@hono/zod-openapi'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import { insertProductSchema, selectProductSchema, updateProductSchema } from '@/db/schema/products'
import { IdParamsSchema, paginationSchema, querySchema } from '@/helper/schema-validation'
import createErrorSchema from '@/lib/create-error-schema'
import createMessageObjectSchema from '@/lib/create-message-object'
import jsonContent from '@/lib/json-content'
import jsonContentOneOf from '@/lib/json-content-one-of'
import jsonContentRequired from '@/lib/json-content-required'
import authMiddleware from '@/middlewares/auth.middleware'
import { requirePermission } from '@/middlewares/permissions.middleware'

export const list = createRoute({
  tags: ['Products'],
  method: 'get',
  path: '/products',
  request: {
    query: querySchema,
  },
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.PRODUCTS.VIEW, PERMISSIONS.PRODUCTS.VIEW_OWN]),
  ],
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.object({
        data: z.array(selectProductSchema),
        pagination: paginationSchema,
      }),
      DESCRIPTIONS.PRODUCT.LIST_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST, false),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const create = createRoute({
  tags: ['Products'],
  method: 'post',
  path: '/products',
  middleware: [...authMiddleware, requirePermission([PERMISSIONS.PRODUCTS.CREATE])],
  request: {
    body: jsonContentRequired(insertProductSchema, DESCRIPTIONS.COMMON.CREATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectProductSchema, DESCRIPTIONS.PRODUCT.CREATE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertProductSchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createMessageObjectSchema(MESSAGES.PRODUCT.ALREADY_EXISTS, false),
      DESCRIPTIONS.PRODUCT.ALREADY_EXISTS
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createMessageObjectSchema(MESSAGES.PRODUCT.NOT_FOUND, false),
      DESCRIPTIONS.PRODUCT.NOT_FOUND
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const getOne = createRoute({
  tags: ['Products'],
  method: 'get',
  path: '/products/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.PRODUCTS.VIEW, PERMISSIONS.PRODUCTS.VIEW_OWN]),
  ],
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectProductSchema, DESCRIPTIONS.PRODUCT.GET_ONE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      DESCRIPTIONS.PRODUCT.INVALID_ID
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createMessageObjectSchema(MESSAGES.PRODUCT.NOT_FOUND, false),
      DESCRIPTIONS.PRODUCT.NOT_FOUND
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const update = createRoute({
  tags: ['Products'],
  method: 'put',
  path: '/products/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.PRODUCTS.UPDATE, PERMISSIONS.PRODUCTS.UPDATE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(updateProductSchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectProductSchema, DESCRIPTIONS.PRODUCT.UPDATE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContentOneOf(
      [createErrorSchema(updateProductSchema), createErrorSchema(IdParamsSchema)],
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createMessageObjectSchema(MESSAGES.PRODUCT.ALREADY_EXISTS, false),
      DESCRIPTIONS.PRODUCT.ALREADY_EXISTS
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createMessageObjectSchema(MESSAGES.PRODUCT.NOT_FOUND, false),
      DESCRIPTIONS.PRODUCT.NOT_FOUND
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

export const remove = createRoute({
  tags: ['Products'],
  method: 'delete',
  path: '/products/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.PRODUCTS.DELETE, PERMISSIONS.PRODUCTS.DELETE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      createMessageObjectSchema(MESSAGES.PRODUCT.DELETE_SUCCESS, true),
      DESCRIPTIONS.PRODUCT.DELETE_SUCCESS
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      DESCRIPTIONS.PRODUCT.INVALID_ID
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createMessageObjectSchema(MESSAGES.PRODUCT.NOT_FOUND, false),
      DESCRIPTIONS.PRODUCT.NOT_FOUND
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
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
