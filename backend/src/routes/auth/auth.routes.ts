import { createRoute, z } from '@hono/zod-openapi'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { DESCRIPTIONS, MESSAGES } from '@/constants/messages-descriptions'
import { loginSchema, selectUserSchema } from '@/db/schema/users'
import createErrorSchema from '@/lib/create-error-schema'
import createMessageObjectSchema from '@/lib/create-message-object'
import jsonContent from '@/lib/json-content'
import jsonContentRequired from '@/lib/json-content-required'
import authMiddleware, { refreshTokenMiddleware } from '@/middlewares/auth.middleware'

// Get current user route
export const getCurrentUser = createRoute({
  tags: ['Auth'],
  method: 'get',
  path: '/auth/me',
  summary: 'Get current user',
  description: 'Retrieves the authenticated user information',
  middleware: [...authMiddleware],
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.object({
        data: selectUserSchema,
      }),
      DESCRIPTIONS.AUTH.USER_RETRIEVED
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.ACCOUNT_DENIED, false),
      DESCRIPTIONS.AUTH.ACCOUNT_DENIED
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.USER_NOT_FOUND, false),
      DESCRIPTIONS.AUTH.USER_NOT_FOUND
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

// Login route
export const login = createRoute({
  tags: ['Auth'],
  method: 'post',
  path: '/auth/login',
  summary: 'User login',
  description: 'Logs in a user to the application',
  request: {
    body: jsonContentRequired(loginSchema, DESCRIPTIONS.AUTH.LOGIN_BODY),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.LOGIN_SUCCESS, true),
      DESCRIPTIONS.AUTH.LOGIN_SUCCESS
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(loginSchema),
      DESCRIPTIONS.COMMON.VALIDATION_ERROR
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.ACCOUNT_DENIED, false),
      DESCRIPTIONS.AUTH.ACCOUNT_DENIED
    ),
    // [HttpStatusCodes.TOO_MANY_REQUESTS]: jsonContent(
    //   z.object({ message: z.string() }),
    //   'Too many login attempts from this IP - please try again later',
    // ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.INVALID_CREDENTIALS, false),
      DESCRIPTIONS.AUTH.INVALID_CREDENTIALS
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

// Logout route
export const logout = createRoute({
  tags: ['Auth'],
  method: 'post',
  path: '/auth/logout',
  summary: 'User logout',
  description: 'Logs out a user from the application',
  middleware: [...authMiddleware],
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.LOGOUT_SUCCESS, true),
      DESCRIPTIONS.AUTH.LOGOUT_SUCCESS
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createMessageObjectSchema(MESSAGES.COMMON.SERVICE_UNAVAILABLE, false),
      DESCRIPTIONS.COMMON.SERVICE_UNAVAILABLE
    ),
  },
})

// Refresh token route
export const refreshTokenFn = createRoute({
  tags: ['Auth'],
  method: 'post',
  path: '/auth/refresh-token',
  summary: 'Refresh token',
  description: 'Generates a new access token using a valid refresh token',
  middleware: [refreshTokenMiddleware],
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.TOKEN_REFRESH_SUCCESS, true),
      DESCRIPTIONS.AUTH.TOKEN_REFRESH_SUCCESS
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      createMessageObjectSchema(MESSAGES.AUTH.ACCOUNT_DENIED, false),
      DESCRIPTIONS.AUTH.ACCOUNT_DENIED
    ),
    // [HttpStatusCodes.TOO_MANY_REQUESTS]: jsonContent(
    //   z.object({ message: z.string() }),
    //   'Too many token refresh requests - please wait before trying again',
    // ),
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

// // Change password route
// export const changePassword = createRoute({
//   tags: ['Auth'],
//   method: 'post',
//   path: '/auth/change-password',
//   security: [{ Bearer: [] }],
//   request: {
//     body: jsonContentRequired(rawPasswordSchema, 'Password change data'),
//   },
//   responses: {
//     [HttpStatusCodes.OK]: {
//       description: 'Password changed successfully',
//     },
//     [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
//       z.object({ message: z.string() }),
//       'Unauthorized',
//     ),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
//       createErrorSchema(rawPasswordSchema),
//       'Validation error',
//     ),
//   },
// })

// // Request password reset route
// export const requestPasswordReset = createRoute({
//   tags: ['Auth'],
//   method: 'post',
//   path: '/auth/forgot-password',
//   request: {
//     body: jsonContentRequired(
//       requestPasswordResetSchema,
//       'Password reset request',
//     ),
//   },
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(
//       messageResponseSchema,
//       'Password reset email sent',
//     ),
//     [HttpStatusCodes.NOT_FOUND]: jsonContent(
//       createErrorSchema(z.string()),
//       'User not found',
//     ),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
//       createErrorSchema(requestPasswordResetSchema),
//       'Validation error',
//     ),
//   },
// })

// // Reset password route
// export const resetPassword = createRoute({
//   tags: ['Auth'],
//   method: 'post',
//   path: '/auth/reset-password',
//   request: {
//     body: jsonContentRequired(resetPasswordSchema, 'Password reset data'),
//   },
//   responses: {
//     [HttpStatusCodes.OK]: jsonContent(
//       messageResponseSchema,
//       'Password reset successfully',
//     ),
//     [HttpStatusCodes.BAD_REQUEST]: jsonContent(
//       createErrorSchema(z.string()),
//       'Invalid or expired token',
//     ),
//     [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
//       createErrorSchema(resetPasswordSchema),
//       'Validation error',
//     ),
//   },
// })

// Type exports for handlers
export type GetCurrentUserRoute = typeof getCurrentUser
export type LoginRoute = typeof login
export type LogoutRoute = typeof logout
export type RefreshTokenRoute = typeof refreshTokenFn
// export type ChangePasswordRoute = typeof changePassword
// export type RequestPasswordResetRoute = typeof requestPasswordReset
// export type ResetPasswordRoute = typeof resetPassword
