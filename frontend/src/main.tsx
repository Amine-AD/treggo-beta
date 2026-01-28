import { createRouter, notFound, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'

import './globals.css'

import { DefaultOptions, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { toast } from 'sonner'
import { userQueryOptions } from '@/apis/auth'
import { ErrorComponent } from '@/components/error-component'
import { LoadingComponent } from '@/components/loading-component'
import { NotFound } from '@/components/not-found'
import { ThemeProvider } from '@/components/theme-provider'
import { ApiError } from '@/lib/api-error-utils'
import { routeTree } from './routeTree.gen'

const defaultOptions: DefaultOptions = {
  queries: {
    retry: (failureCount, error) => {
      console.info('failureCount =========> ', failureCount)
      // Must check instance again for type safety
      if (error instanceof ApiError) {
        const status = error.status
        // Don't retry on auth or validation errors
        if (status === 401 || status === 403 || status === 422 || status === 422 || status === 404)
          return false
      }
      return failureCount < 2 // Retry up to 2 times for other errors
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  },
}

export const queryClient = new QueryClient({ defaultOptions })

const currentPath = window.location.pathname + window.location.search

const handleGlobalError = (error: unknown) => {
  if (error instanceof ApiError) {
    const status = error.status
    const errorMessage = error.message

    // 1. Handle 401: Unauthorized (Session Expired)
    if (status === 401) {
      console.info('401 ====> ', 'Unauthorized: Session may have expired.')
      queryClient.setQueryData(userQueryOptions().queryKey, null)
      toast.error(errorMessage)
      throw router.navigate({ to: '/login', search: { redirect: currentPath } })
    }

    // 2. Handle 403: Forbidden
    if (status === 403) {
      console.info('403 ====> ', "Access Denied: You don't have permission for this.")
      // throw router.navigate({ to: '/dashboard' })
    }

    // 3. Handle 404: Not Found
    if (status === 404) {
      console.info('404 ====> ', 'Resource Not Found')
      throw notFound()
    }

    // 4. Handle other Client or Server errors (4xx or 5xx)
    if (status >= 400) {
      // --- PRODUCTION IMPLEMENTATION ---
      // A. Determine the message to show the user (masking 5xx details)
      const userFacingMessage =
        status >= 500
          ? 'A server error occurred. Please try again later.'
          : errorMessage || `Request failed with error code ${status}.`

      // B. Provide User Feedback (Toast)
      toast.error(userFacingMessage)

      if (status >= 500) {
        // C. Report Critical Errors (Optional: Integrate a Sentry/Datadog client here)
        // console.error(`CRITICAL SERVER ERROR ${status}:`, error);
        // Sentry.captureException(error);
      }

      // D. Do NOT throw or return anything here. Let the function end.
      // This prevents a local data fetch failure from triggering a full ErrorComponent page render.
      return
    }
  }
}

// 2. Configure the QueryClient with the type-safe handler
queryClient.getQueryCache().config.onError = handleGlobalError
// queryClient.getMutationCache().config.onError = handleGlobalError

// Create a new router instance
const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultNotFoundComponent: NotFound,
  defaultErrorComponent: ErrorComponent,
  defaultPendingComponent: LoadingComponent,
})

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Render the app
const rootElement = document.getElementById('root')!

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <ThemeProvider defaultTheme='dark' storageKey='vite-ui-theme'>
      <StrictMode>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </StrictMode>
    </ThemeProvider>
  )
}

// fix field already existed in the UI
// add duplicate function
// show loading screen when i login and logout
// recheck all input placeholders
// recheck all empty states
// recheck all skeleton forms
// recheck each form header and subheader
// build can and can not component for user permession actions use case
// build access page permession to protect some pages
