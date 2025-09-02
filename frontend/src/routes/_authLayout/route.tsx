import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authLayout')({
  component: AuthLayout,
})

function AuthLayout() {
  return (
    <div>
      <div className='flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10'>
        <div className='w-full max-w-sm md:max-w-3xl'>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
