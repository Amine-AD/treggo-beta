import { createRoute, z } from '@hono/zod-openapi'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
import {
  insertCategorySchema,
  selectCategorySchema,
  updateCategorySchema,
} from '@/db/schema/categories'
import createErrorSchema from '@/lib/create-error-schema'
import createMessageObjectSchema from '@/lib/create-message-object'
import IdParamsSchema from '@/lib/id-params'
import jsonContent from '@/lib/json-content'
import jsonContentOneOf from '@/lib/json-content-one-of'
import jsonContentRequired from '@/lib/json-content-required'
import authMiddleware from '@/middlewares/auth.middleware'

const querySchema = z.object({
  limit: z.coerce.number().min(1).max(100).optional().default(20),
  offset: z.coerce.number().min(0).optional().default(0),
  search: z.string().optional(),
})

export const list = createRoute({
  tags: ['Categories'],
  method: 'get',
  path: '/categories',
  request: {
    query: querySchema,
  },
  middleware: [...authMiddleware],
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.object({
        data: z.array(selectCategorySchema),
        pagination: z.object({
          page: z.number(),
          pageSize: z.number(),
          total: z.number(),
          totalPages: z.number(),
          hasNextPage: z.boolean(),
          hasPreviousPage: z.boolean(),
        }),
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
  middleware: [...authMiddleware],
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
  middleware: [...authMiddleware],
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
  middleware: [...authMiddleware],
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
  middleware: [...authMiddleware],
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
