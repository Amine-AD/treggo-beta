import { ApiRoutes } from '@backend/src/routes'
import { hc } from 'hono/client'
// import { ApiError, ValidationError } from '@/lib/api-error-utils'

// // import { refreshToken } from '@/apis/auth'
// // import { ApiError } from '@/lib/api-error-utils'

// // export const clientApi = hc<ApiRoutes>('/api', {
// //   fetch: (input: RequestInfo | URL, init?: RequestInit) =>
// //     fetch(input, {
// //       ...init,
// //       credentials: 'include',
// //     }),
// // })

// let isRefreshing = false
// // const refreshPromise: Promise<void> | null = null

// const interceptorFetch = async (
//   input: RequestInfo | URL,
//   init?: RequestInit
// ): Promise<Response> => {
//   const originalRequest = { input, init }

//   // 1. Initial attempt
//   let response = await fetch(input, { ...init, credentials: 'include' })

//   // 2. Check for 401 and try to refresh
//   if (response.status === 401) {
//     // a) Start refresh if necessary
//     if (!isRefreshing) {
//       isRefreshing = true
//       // refreshPromise = (async () => {
//       //   try {
//       //     // This call throws ApiError on failure, which handles the error propagation
//       //     await refreshToken()
//       //   } finally {
//       //     isRefreshing = false
//       //     refreshPromise = null
//       //   }
//       // })()
//     }

//     // b) Wait for the refresh to complete or fail
//     // if (refreshPromise) {
//     //   // 🔥 FIX 1: Directly await the promise. If it rejects (refresh failed),
//     //   // the error (ApiError) will naturally be thrown here.
//     //   await refreshPromise
//     // }

//     // c) If refresh succeeded, retry the original request
//     // This line only runs if refreshPromise successfully resolves.
//     response = await fetch(originalRequest.input, {
//       ...originalRequest.init,
//       credentials: 'include',
//     })
//   }

//   // 3. Throw custom error for non-successful responses (including a potentially failed retry)
//   // console.info('response =======> ', response)
//   if (!response.ok) {
//     if (response.status === 500) {
//       throw new ApiError(
//         'Cannot connect to the server. Please check your connection or try again later.',
//         response.status // Preserve the HTTP status code (e.g., 400, 401, 500)
//       )
//     }

//     const errorRes = await response.json()

//     if ('error' in errorRes && errorRes.error.issues) {
//       console.info('ValidationError ===========> ', errorRes)
//       throw new ValidationError(errorRes.message || 'Validation failed', errorRes.error)
//     }

//     console.info('ApiError ===========> ', errorRes)
//     throw new ApiError(
//       errorRes.message || 'An unknown API error occurred.',
//       response.status, // Preserve the HTTP status code (e.g., 400, 401, 500)
//       errorRes
//     )
//   }

//   return response
// }

// 4. Export the Hono Client with the interceptor
// export const clientApi = hc<ApiRoutes>('/api', {
//   fetch: interceptorFetch, // Use our intercepted fetch function
// })

export const clientApi = hc<ApiRoutes>('/api', {
  fetch: (input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, {
      ...init,
      credentials: 'include',
    }),
})

export const publicClientApi = hc<ApiRoutes>('/api', {
  fetch: (input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, {
      ...init,
      credentials: 'include',
    }),
})
