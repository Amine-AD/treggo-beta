import z from 'zod'

type ApiResponseBody = Record<string, unknown> | null | undefined

export class ApiError extends Error {
  readonly status: number

  readonly responseBody: ApiResponseBody

  constructor(message: string, status: number, responseBody: ApiResponseBody = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.responseBody = responseBody

    Object.setPrototypeOf(this, ApiError.prototype)
  }
}

type ValidationErrorResponse = {
  issues: z.core.$ZodIssue[]
}

export class ValidationError extends Error {
  readonly zodError: ValidationErrorResponse

  constructor(message: string, zodError: ValidationErrorResponse) {
    super(message)
    this.name = 'ValidationError'
    this.zodError = zodError

    Object.setPrototypeOf(this, ValidationError.prototype)
  }
}

export function getFriendlyErrorContent(errorCode: number): {
  title: string
  description: string
  actions: 'refresh' | 'login' | 'navigate'
} {
  switch (errorCode) {
    // ------------------- CLIENT ERRORS (4xx) -------------------
    case 400: // Bad Request (e.g., validation error like your 'pageSizes' typo)
      return {
        title: 'Invalid Request',
        description:
          'The information sent was incorrect. Please return home and try navigating again.',
        actions: 'navigate',
      }
    case 401: // Unauthorized (Missing or invalid auth)
      return {
        title: 'Authentication Required',
        description:
          'You need to be signed in to view this page. Please log in or register an account.',
        actions: 'login',
      }
    case 403: // Forbidden (Authenticated but lacking permission)
      return {
        title: 'Access Denied',
        description:
          'You do not have permission to view this resource. Contact support if you believe this is an error.',
        actions: 'navigate',
      }
    case 404: // Not Found
      return {
        title: 'Page Not Found',
        description: "The page you are looking for doesn't exist or has been moved.",
        actions: 'navigate',
      }
    case 429: // Too Many Requests
      return {
        title: 'Rate Limit Exceeded',
        description:
          'You have made too many requests. Please wait a few moments before trying again.',
        actions: 'refresh',
      }

    // ------------------- SERVER ERRORS (5xx) -------------------
    case 503: // Service Unavailable (Maintenance)
      return {
        title: 'Service Unavailable',
        description:
          'We are currently undergoing scheduled maintenance. Please check back shortly.',
        actions: 'refresh',
      }
    default: // 500 Internal Server Error (Generic Catch-all)
      return {
        title: 'Internal Server Error',
        description:
          "Oops! Something went wrong on our end. We've logged the error and are working on a fix. Please try refreshing.",
        actions: 'refresh',
      }
  }
}

export function getErrorCode(error: Error): number {
  // 1. Check for our custom ApiError
  if (error.name === 'ApiError' && 'status' in error && typeof error.status === 'number') {
    return error.status
  }

  // 2. Keep the existing logic as a fallback for other error types
  if ('status' in error && typeof error.status === 'number') {
    return error.status
  }

  if ('statusCode' in error && typeof error.statusCode === 'number') {
    return error.statusCode
  }

  // Fallback for unexpected or network errors
  return 500
}
