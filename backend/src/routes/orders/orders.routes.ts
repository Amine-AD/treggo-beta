import { createRoute, z } from '@hono/zod-openapi'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import {
  insertOrderSchema,
  insertOrderWithItemsSchema,
  orderWithItemsAndCustomerSchema,
  selectOrderSchema,
  updateOrderSchema,
  updateOrderStatusSchema,
  updateOrderWithItemsSchema,
} from '@/db/schemas/order-schemas'
import { IdParamsSchema, paginationSchema, querySchema } from '@/helper/schema-validation'
import createErrorMessageObjectSchema from '@/lib/create-error-message-object'
import createErrorSchema from '@/lib/create-error-schema'
import createMessageObjectSchema from '@/lib/create-message-object'
import createSuccessMessageObjectSchema from '@/lib/create-success-message-object'
import jsonContent from '@/lib/json-content'
import jsonContentOneOf from '@/lib/json-content-one-of'
import jsonContentRequired from '@/lib/json-content-required'
import authMiddleware from '@/middlewares/auth.middleware'
import { requirePermission } from '@/middlewares/permissions.middleware'

export const list = createRoute({
  tags: ['Orders'],
  method: 'get',
  path: '/orders',
  request: {
    query: querySchema,
  },
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.ORDERS.VIEW, PERMISSIONS.ORDERS.VIEW_OWN]),
  ],
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.object({
        data: z.array(orderWithItemsAndCustomerSchema),
        pagination: paginationSchema,
      }),
      DESCRIPTIONS.ORDER.LIST_SUCCESS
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
  tags: ['Orders'],
  method: 'post',
  path: '/orders',
  middleware: [...authMiddleware, requirePermission([PERMISSIONS.ORDERS.CREATE])],
  request: {
    body: jsonContentRequired(insertOrderWithItemsSchema, DESCRIPTIONS.COMMON.CREATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      orderWithItemsAndCustomerSchema,
      DESCRIPTIONS.ORDER.CREATE_SUCCESS
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertOrderSchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.ORDER.ALREADY_EXISTS),
      DESCRIPTIONS.ORDER.ALREADY_EXISTS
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

export const getOne = createRoute({
  tags: ['Orders'],
  method: 'get',
  path: '/orders/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.ORDERS.VIEW, PERMISSIONS.ORDERS.VIEW_OWN]),
  ],
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      orderWithItemsAndCustomerSchema,
      DESCRIPTIONS.ORDER.GET_ONE_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.ORDER.NOT_FOUND),
      DESCRIPTIONS.ORDER.NOT_FOUND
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
  tags: ['Orders'],
  method: 'put',
  path: '/orders/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.ORDERS.UPDATE, PERMISSIONS.ORDERS.UPDATE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(updateOrderWithItemsSchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      orderWithItemsAndCustomerSchema,
      DESCRIPTIONS.ORDER.UPDATE_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(updateOrderSchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.ORDER.NOT_FOUND),
      DESCRIPTIONS.ORDER.NOT_FOUND
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.ORDER.ALREADY_EXISTS),
      DESCRIPTIONS.ORDER.ALREADY_EXISTS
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

export const updateState = createRoute({
  tags: ['Orders'],
  method: 'put',
  path: '/orders/{id}/state',
  middleware: [...authMiddleware, requirePermission([PERMISSIONS.ORDERS.UPDATE_STATE])],
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(updateOrderStatusSchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectOrderSchema, DESCRIPTIONS.ORDER.UPDATE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContentOneOf(
      [createErrorSchema(updateOrderStatusSchema), createErrorSchema(IdParamsSchema)],
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createMessageObjectSchema(MESSAGES.ORDER.NOT_FOUND, false),
      DESCRIPTIONS.ORDER.NOT_FOUND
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
  tags: ['Orders'],
  method: 'delete',
  path: '/orders/{id}',
  middleware: [
    ...authMiddleware,
    requirePermission([PERMISSIONS.ORDERS.DELETE, PERMISSIONS.ORDERS.DELETE_OWN]),
  ],
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      createSuccessMessageObjectSchema(MESSAGES.ORDER.DELETE_SUCCESS),
      DESCRIPTIONS.ORDER.DELETE_SUCCESS
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorMessageObjectSchema(MESSAGES.ORDER.NOT_FOUND),
      DESCRIPTIONS.ORDER.NOT_FOUND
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
export type UpdateStateRoute = typeof updateState
export type RemoveRoute = typeof remove
