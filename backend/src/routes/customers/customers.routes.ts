import { createRoute, z } from '@hono/zod-openapi'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import {
  insertCustomerSchema,
  selectCustomerSchema,
  updateCustomerSchema,
} from '@/db/schemas/customer-schemas'
import { IdParamsSchema, paginationSchema, querySchema } from '@/helper/schema-validation'
import createErrorMessageObjectSchema from '@/lib/create-error-message-object'
import createErrorSchema from '@/lib/create-error-schema'
import createMessageObjectSchema from '@/lib/create-message-object'
import jsonContent from '@/lib/json-content'
import jsonContentRequired from '@/lib/json-content-required'
import authMiddleware from '@/middlewares/auth.middleware'
import { requirePermission } from '@/middlewares/permissions.middleware'

export const list = createRoute({
  tags: ['Customers'],
  method: 'get',
  path: '/customers',
  request: {
    query: querySchema,
  },
  middleware: [
    ...authMiddleware,
    requirePermission([
      PERMISSIONS.CUSTOMERS.VIEW,
      PERMISSIONS.CUSTOMERS.VIEW_OWN,
      PERMISSIONS.CUSTOMERS.SEARCH,
    ]),
  ],
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.object({
        data: z.array(selectCustomerSchema),
        pagination: paginationSchema,
      }),
      DESCRIPTIONS.CUSTOMER.LIST_SUCCESS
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
  tags: ['Customers'],
  method: 'post',
  path: '/customers',
  middleware: [...authMiddleware, requirePermission([PERMISSIONS.CUSTOMERS.CREATE])],
  request: {
    body: jsonContentRequired(insertCustomerSchema, DESCRIPTIONS.COMMON.CREATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectCustomerSchema, DESCRIPTIONS.CUSTOMER.CREATE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertCustomerSchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.CUSTOMER.ALREADY_EXISTS),
      DESCRIPTIONS.CUSTOMER.ALREADY_EXISTS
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
  tags: ['Customers'],
  method: 'get',
  path: '/customers/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.CUSTOMERS.VIEW, PERMISSIONS.CUSTOMERS.VIEW_OWN]),
  ],
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectCustomerSchema, DESCRIPTIONS.CUSTOMER.GET_ONE_SUCCESS),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.CUSTOMER.NOT_FOUND),
      DESCRIPTIONS.CUSTOMER.NOT_FOUND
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
  tags: ['Customers'],
  method: 'put',
  path: '/customers/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.CUSTOMERS.UPDATE, PERMISSIONS.CUSTOMERS.UPDATE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(updateCustomerSchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectCustomerSchema, DESCRIPTIONS.CUSTOMER.UPDATE_SUCCESS),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(updateCustomerSchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.CUSTOMER.ALREADY_EXISTS),
      DESCRIPTIONS.CUSTOMER.ALREADY_EXISTS
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.CUSTOMER.NOT_FOUND),
      DESCRIPTIONS.CUSTOMER.NOT_FOUND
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
  tags: ['Customers'],
  method: 'delete',
  path: '/customers/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.CUSTOMERS.DELETE, PERMISSIONS.CUSTOMERS.DELETE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      createMessageObjectSchema(MESSAGES.CUSTOMER.DELETE_SUCCESS, true),
      DESCRIPTIONS.CUSTOMER.DELETE_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.CUSTOMER.NOT_FOUND),
      DESCRIPTIONS.CUSTOMER.NOT_FOUND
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
