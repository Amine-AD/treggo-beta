import { createRoute, z } from '@hono/zod-openapi'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import {
  insertProductSchemaTyped,
  selectProductWithCategorySchema,
  updateProductSchemaTyped,
} from '@/db/schemas/product-schemas'
import { IdParamsSchema, paginationSchema, querySchema } from '@/helper/schema-validation'
import createErrorMessageObjectSchema from '@/lib/create-error-message-object'
import createErrorSchema from '@/lib/create-error-schema'
import createSuccessMessageObjectSchema from '@/lib/create-success-message-object'
import jsonContent from '@/lib/json-content'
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
        data: z.array(selectProductWithCategorySchema),
        pagination: paginationSchema,
      }),
      DESCRIPTIONS.PRODUCT.LIST_SUCCESS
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

// createMessageObjectSchema
export const create = createRoute({
  tags: ['Products'],
  method: 'post',
  path: '/products',
  middleware: [...authMiddleware, requirePermission([PERMISSIONS.PRODUCTS.CREATE])],
  request: {
    body: jsonContentRequired(insertProductSchemaTyped, DESCRIPTIONS.COMMON.CREATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectProductWithCategorySchema,
      DESCRIPTIONS.PRODUCT.CREATE_SUCCESS
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertProductSchemaTyped),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.PRODUCT.ALREADY_EXISTS),
      DESCRIPTIONS.PRODUCT.ALREADY_EXISTS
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
    [HttpStatusCodes.OK]: jsonContent(
      selectProductWithCategorySchema,
      DESCRIPTIONS.PRODUCT.GET_ONE_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.PRODUCT.NOT_FOUND),
      DESCRIPTIONS.PRODUCT.NOT_FOUND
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
  tags: ['Products'],
  method: 'put',
  path: '/products/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.PRODUCTS.UPDATE, PERMISSIONS.PRODUCTS.UPDATE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(updateProductSchemaTyped, DESCRIPTIONS.COMMON.UPDATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectProductWithCategorySchema,
      DESCRIPTIONS.PRODUCT.UPDATE_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(updateProductSchemaTyped),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.PRODUCT.ALREADY_EXISTS),
      DESCRIPTIONS.PRODUCT.ALREADY_EXISTS
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.PRODUCT.NOT_FOUND),
      DESCRIPTIONS.PRODUCT.NOT_FOUND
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
      createSuccessMessageObjectSchema(MESSAGES.PRODUCT.DELETE_SUCCESS),
      DESCRIPTIONS.PRODUCT.DELETE_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.PRODUCT.NOT_FOUND),
      DESCRIPTIONS.PRODUCT.NOT_FOUND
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
export type RemoveRoute = typeof remove
