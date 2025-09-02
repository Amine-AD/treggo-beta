// import { createRoute, z } from '@hono/zod-openapi'
// import * as HttpStatusCodes from '@/constants/http-status-codes'
// import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
// import {
//   insertInventorySchema,
//   selectInventorySchema,
//   updateInventorySchema,
// } from '@/db/schema/inventories'
// import createErrorSchema from '@/lib/create-error-schema'
// import createMessageObjectSchema from '@/lib/create-message-object'
// import IdParamsSchema from '@/lib/id-params'
// import jsonContent from '@/lib/json-content'
// import jsonContentOneOf from '@/lib/json-content-one-of'
// import jsonContentRequired from '@/lib/json-content-required'
// import authMiddleware from '@/middlewares/auth.middleware'

// export const list = createRoute({
//   tags: ['Inventories'],
//   method: 'get',
//   path: '/inventories',
//   middleware: [...authMiddleware],
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(
//       z.object({
//         data: z.array(selectInventorySchema),
//       }),
//       DESCRIPTIONS.INVENTORY.LIST_SUCCESS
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
//   tags: ['Inventories'],
//   method: 'post',
//   path: '/inventories',
//   middleware: [...authMiddleware],
//   request: {
//     body: jsonContentRequired(insertInventorySchema, DESCRIPTIONS.COMMON.CREATE_BODY),
//   },
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(selectInventorySchema, DESCRIPTIONS.INVENTORY.CREATE_SUCCESS),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
//       createErrorSchema(insertInventorySchema),
//       DESCRIPTIONS.COMMON.VALIDATION_ERROR
//     ),
//     [HttpStatusCodes.CONFLICT]: jsonContent(
//       createMessageObjectSchema(MESSAGES.INVENTORY.ALREADY_EXISTS, false),
//       DESCRIPTIONS.INVENTORY.ALREADY_EXISTS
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
//   tags: ['Inventories'],
//   method: 'get',
//   path: '/inventories/{id}',
//   middleware: [...authMiddleware],
//   request: {
//     params: IdParamsSchema,
//   },
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(
//       selectInventorySchema,
//       DESCRIPTIONS.INVENTORY.GET_ONE_SUCCESS
//     ),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
//       createErrorSchema(IdParamsSchema),
//       DESCRIPTIONS.INVENTORY.INVALID_ID
//     ),
//     [HttpStatusCodes.NOT_FOUND]: jsonContent(
//       createMessageObjectSchema(MESSAGES.INVENTORY.NOT_FOUND, false),
//       DESCRIPTIONS.INVENTORY.NOT_FOUND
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
//   tags: ['Inventories'],
//   method: 'put',
//   path: '/inventories/{id}',
//   middleware: [...authMiddleware],
//   request: {
//     params: IdParamsSchema,
//     body: jsonContentRequired(updateInventorySchema, DESCRIPTIONS.COMMON.UPDATE_BODY),
//   },
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(selectInventorySchema, DESCRIPTIONS.INVENTORY.UPDATE_SUCCESS),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContentOneOf(
//       [createErrorSchema(updateInventorySchema), createErrorSchema(IdParamsSchema)],
//       DESCRIPTIONS.COMMON.VALIDATION_ERROR
//     ),
//     [HttpStatusCodes.CONFLICT]: jsonContent(
//       createMessageObjectSchema(MESSAGES.INVENTORY.ALREADY_EXISTS, false),
//       DESCRIPTIONS.INVENTORY.ALREADY_EXISTS
//     ),
//     [HttpStatusCodes.NOT_FOUND]: jsonContent(
//       createMessageObjectSchema(MESSAGES.INVENTORY.NOT_FOUND, false),
//       DESCRIPTIONS.INVENTORY.NOT_FOUND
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
//   tags: ['Inventories'],
//   method: 'delete',
//   path: '/inventories/{id}',
//   middleware: [...authMiddleware],
//   request: {
//     params: IdParamsSchema,
//   },
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(
//       createMessageObjectSchema(MESSAGES.INVENTORY.DELETE_SUCCESS, true),
//       DESCRIPTIONS.INVENTORY.DELETE_SUCCESS
//     ),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
//       createErrorSchema(IdParamsSchema),
//       DESCRIPTIONS.INVENTORY.INVALID_ID
//     ),
//     [HttpStatusCodes.NOT_FOUND]: jsonContent(
//       createMessageObjectSchema(MESSAGES.INVENTORY.NOT_FOUND, false),
//       DESCRIPTIONS.INVENTORY.NOT_FOUND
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
