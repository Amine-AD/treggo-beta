// import { createRoute, z } from '@hono/zod-openapi'
// import * as HttpStatusCodes from '@/constants/http-status-codes'
// import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
// import {
//   insertWarehouseSchema,
//   selectWarehouseSchema,
//   updateWarehouseSchema,
// } from '@/db/schema/warehouses'
// import createErrorSchema from '@/lib/create-error-schema'
// import createMessageObjectSchema from '@/lib/create-message-object'
// import IdParamsSchema from '@/lib/id-params'
// import jsonContent from '@/lib/json-content'
// import jsonContentOneOf from '@/lib/json-content-one-of'
// import jsonContentRequired from '@/lib/json-content-required'
// import authMiddleware from '@/middlewares/auth.middleware'

// export const list = createRoute({
//   tags: ['Warehouses'],
//   method: 'get',
//   path: '/warehouses',
//   middleware: [...authMiddleware],
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(
//       z.object({
//         data: z.array(selectWarehouseSchema),
//       }),
//       DESCRIPTIONS.WAREHOUSE.LIST_SUCCESS
//     ),
//     [HttpStatusCodes.BAD_REQUEST]: jsonContent(
//       createMessageObjectSchema(MESSAGES.COMMON.BAD_REQUEST, false),
//       DESCRIPTIONS.COMMON.BAD_REQUEST
//     ),
//     [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
//       createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
//       DESCRIPTIONS.AUTH.UNAUTHORIZED
//     ),
//     [HttpStatusCodes.FORBIDDEN]: jsonContent(
//       createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
//       DESCRIPTIONS.AUTH.FORBIDDEN
//     ),
//     [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
//       createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
//       DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
//     ),
//   },
// })

// export const create = createRoute({
//   tags: ['Warehouses'],
//   method: 'post',
//   path: '/warehouses',
//   middleware: [...authMiddleware],
//   request: {
//     body: jsonContentRequired(insertWarehouseSchema, DESCRIPTIONS.COMMON.CREATE_BODY),
//   },
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(selectWarehouseSchema, DESCRIPTIONS.WAREHOUSE.CREATE_SUCCESS),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
//       createErrorSchema(insertWarehouseSchema),
//       DESCRIPTIONS.COMMON.VALIDATION_ERROR
//     ),
//     [HttpStatusCodes.CONFLICT]: jsonContent(
//       createMessageObjectSchema(MESSAGES.WAREHOUSE.ALREADY_EXISTS, false),
//       DESCRIPTIONS.WAREHOUSE.ALREADY_EXISTS
//     ),
//     [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
//       createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
//       DESCRIPTIONS.AUTH.UNAUTHORIZED
//     ),
//     [HttpStatusCodes.FORBIDDEN]: jsonContent(
//       createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
//       DESCRIPTIONS.AUTH.FORBIDDEN
//     ),
//     [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
//       createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
//       DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
//     ),
//   },
// })

// export const getOne = createRoute({
//   tags: ['Warehouses'],
//   method: 'get',
//   path: '/warehouses/{id}',
//   middleware: [...authMiddleware],
//   request: {
//     params: IdParamsSchema,
//   },
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(
//       selectWarehouseSchema,
//       DESCRIPTIONS.WAREHOUSE.GET_ONE_SUCCESS
//     ),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
//       createErrorSchema(IdParamsSchema),
//       DESCRIPTIONS.WAREHOUSE.INVALID_ID
//     ),
//     [HttpStatusCodes.NOT_FOUND]: jsonContent(
//       createMessageObjectSchema(MESSAGES.WAREHOUSE.NOT_FOUND, false),
//       DESCRIPTIONS.WAREHOUSE.NOT_FOUND
//     ),
//     [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
//       createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
//       DESCRIPTIONS.AUTH.UNAUTHORIZED
//     ),
//     [HttpStatusCodes.FORBIDDEN]: jsonContent(
//       createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
//       DESCRIPTIONS.AUTH.FORBIDDEN
//     ),
//     [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
//       createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
//       DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
//     ),
//   },
// })

// export const update = createRoute({
//   tags: ['Warehouses'],
//   method: 'put',
//   path: '/warehouses/{id}',
//   middleware: [...authMiddleware],
//   request: {
//     params: IdParamsSchema,
//     body: jsonContentRequired(updateWarehouseSchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
//   },
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(selectWarehouseSchema, DESCRIPTIONS.WAREHOUSE.UPDATE_SUCCESS),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContentOneOf(
//       [createErrorSchema(updateWarehouseSchema), createErrorSchema(IdParamsSchema)],
//       DESCRIPTIONS.COMMON.VALIDATION_ERROR
//     ),
//     [HttpStatusCodes.NOT_FOUND]: jsonContent(
//       createMessageObjectSchema(MESSAGES.WAREHOUSE.NOT_FOUND, false),
//       DESCRIPTIONS.WAREHOUSE.NOT_FOUND
//     ),
//     [HttpStatusCodes.CONFLICT]: jsonContent(
//       createMessageObjectSchema(MESSAGES.WAREHOUSE.ALREADY_EXISTS, false),
//       DESCRIPTIONS.WAREHOUSE.ALREADY_EXISTS
//     ),
//     [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
//       createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
//       DESCRIPTIONS.AUTH.UNAUTHORIZED
//     ),
//     [HttpStatusCodes.FORBIDDEN]: jsonContent(
//       createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
//       DESCRIPTIONS.AUTH.FORBIDDEN
//     ),
//     [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
//       createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
//       DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
//     ),
//   },
// })

// export const remove = createRoute({
//   tags: ['Warehouses'],
//   method: 'delete',
//   path: '/warehouses/{id}',
//   middleware: [...authMiddleware],
//   request: {
//     params: IdParamsSchema,
//   },
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(
//       createMessageObjectSchema(MESSAGES.WAREHOUSE.DELETE_SUCCESS, true),
//       DESCRIPTIONS.WAREHOUSE.DELETE_SUCCESS
//     ),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
//       createErrorSchema(IdParamsSchema),
//       DESCRIPTIONS.WAREHOUSE.INVALID_ID
//     ),
//     [HttpStatusCodes.NOT_FOUND]: jsonContent(
//       createMessageObjectSchema(MESSAGES.WAREHOUSE.NOT_FOUND, false),
//       DESCRIPTIONS.WAREHOUSE.NOT_FOUND
//     ),
//     [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
//       createMessageObjectSchema(MESSAGES.AUTH.UNAUTHORIZED, false),
//       DESCRIPTIONS.AUTH.UNAUTHORIZED
//     ),
//     [HttpStatusCodes.FORBIDDEN]: jsonContent(
//       createMessageObjectSchema(MESSAGES.AUTH.FORBIDDEN, false),
//       DESCRIPTIONS.AUTH.FORBIDDEN
//     ),
//     [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
//       createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
//       DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
//     ),
//   },
// })

// export type ListRoute = typeof list
// export type CreateRoute = typeof create
// export type GetOneRoute = typeof getOne
// export type UpdateRoute = typeof update
// export type RemoveRoute = typeof remove
