import { createRoute, z } from '@hono/zod-openapi'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
import { PERMISSIONS } from '@/constants/permissions'
import {
  insertOrderItemSchema,
  insertOrderSchema,
  selectOrderItemSchema,
  selectOrderSchema,
  updateOrderSchema,
  updateOrderStateSchema,
} from '@/db/schemas/order-schemas'
import { IdParamsSchema, paginationSchema, querySchema } from '@/helper/schema-validation'
import createErrorSchema from '@/lib/create-error-schema'
import createMessageObjectSchema from '@/lib/create-message-object'
import jsonContent from '@/lib/json-content'
import jsonContentOneOf from '@/lib/json-content-one-of'
import jsonContentRequired from '@/lib/json-content-required'
import authMiddleware from '@/middlewares/auth.middleware'
import { requirePermission } from '@/middlewares/permissions.middleware'

const orderWithItemsSchema = selectOrderSchema.extend({
  orderItems: z.array(selectOrderItemSchema),
})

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
        data: z.array(orderWithItemsSchema),
        pagination: paginationSchema,
      }),
      DESCRIPTIONS.ORDER.LIST_SUCCESS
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

const insertOrderWithItemsSchema = insertOrderSchema.extend({
  orderItems: z.array(insertOrderItemSchema).min(1, 'Order must contain at least one item'),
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
    [HttpStatusCodes.OK]: jsonContent(orderWithItemsSchema, DESCRIPTIONS.ORDER.CREATE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertOrderSchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createMessageObjectSchema(MESSAGES.ORDER.NOT_FOUND, false),
      DESCRIPTIONS.ORDER.NOT_FOUND
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createMessageObjectSchema(MESSAGES.ORDER.ALREADY_EXISTS, false),
      DESCRIPTIONS.ORDER.ALREADY_EXISTS
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
      DESCRIPTIONS.AUTH.UNAUTHORIZED
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
      DESCRIPTIONS.AUTH.FORBIDDEN
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST, false),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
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
    [HttpStatusCodes.OK]: jsonContent(orderWithItemsSchema, DESCRIPTIONS.ORDER.GET_ONE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      'Invalid id error'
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

const updateOrderWithItemsSchema = updateOrderSchema.extend({
  orderItems: z
    .array(insertOrderItemSchema)
    .refine((items) => items.length > 0, 'At least one item is required')
    .optional(),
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
    [HttpStatusCodes.OK]: jsonContent(orderWithItemsSchema, DESCRIPTIONS.ORDER.UPDATE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContentOneOf(
      [createErrorSchema(updateOrderSchema), createErrorSchema(IdParamsSchema)],
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      createMessageObjectSchema(MESSAGES.ORDER.ALREADY_EXISTS, false),
      DESCRIPTIONS.ORDER.ALREADY_EXISTS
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
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST, false),
      DESCRIPTIONS.COMMON.BAD_REQUEST
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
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
    body: jsonContentRequired(updateOrderStateSchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectOrderSchema, DESCRIPTIONS.ORDER.UPDATE_SUCCESS),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContentOneOf(
      [createErrorSchema(updateOrderStateSchema), createErrorSchema(IdParamsSchema)],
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
      createMessageObjectSchema(MESSAGES.ORDER.DELETE_SUCCESS, true),
      DESCRIPTIONS.ORDER.DELETE_SUCCESS
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      DESCRIPTIONS.ORDER.INVALID_ID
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
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST, false),
      DESCRIPTIONS.COMMON.BAD_REQUEST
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
export type UpdateStateRoute = typeof updateState
export type RemoveRoute = typeof remove
