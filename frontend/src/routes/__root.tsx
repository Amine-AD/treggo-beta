import { type QueryClient } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { createRootRouteWithContext, Outlet, useRouterState } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { LoadingComponent } from '@/components/loading-component'
import { Toaster } from '@/components/ui/sonner'

interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => {
    const { status } = useRouterState()

    return (
      <>
        {status === 'pending' && <LoadingComponent />}
        <Outlet />
        <Toaster
          toastOptions={{
            duration: 10_000,
          }}
        />
        <ReactQueryDevtools />
        <TanStackRouterDevtools position='bottom-left' />
      </>
    )
  },
})
