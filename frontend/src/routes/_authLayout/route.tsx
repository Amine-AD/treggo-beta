import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import z from 'zod'
import { userQueryOptions } from '@/apis/auth'

const searchSchema = z.object({
  redirect: z.string().optional().catch('/dashboard'),
})

export const Route = createFileRoute('/_authLayout')({
  component: AuthLayout,
  validateSearch: searchSchema,
  beforeLoad: async ({ context, search }) => {
    const user = await context.queryClient.ensureQueryData(userQueryOptions()).catch(() => null)

    if (user) {
      throw redirect({
        to: search.redirect || '/dashboard',
      })
    }
  },
})

function AuthLayout() {
  return (
    <main>
      <div className='flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10'>
        <div className='w-full max-w-sm md:max-w-3xl'>
          <Outlet />
        </div>
      </div>
    </main>
  )
}
