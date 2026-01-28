import { queryOptions } from '@tanstack/react-query'
import { createFileRoute, useLoaderData } from '@tanstack/react-router'
import { getUserById } from '@/apis/users'
import { StaffForm } from '@/components/pages/staff/forms/StaffForm'
import { StaffFormSkeleton } from '@/components/pages/staff/Skeleton/StaffFormSkeleton'
import { guardRoute } from '@/lib/guard-route'

const StaffHeader = () => (
  <div>
    <h1 className='font-medium text-2xl'>Edit a staff</h1>
    <p className='mt-2 text-muted-foreground'>
      Staff help managing your store, products and orders.
    </p>
  </div>
)

export const staffQueryOptions = (staffId: string) =>
  queryOptions({
    queryKey: ['staff-list', staffId],
    queryFn: () => getUserById(staffId),
    staleTime: 30 * 60 * 1000, // 30 minutes
  })

export const Route = createFileRoute('/_appLayout/staff-list/edit/$staffId')({
  component: RouteComponent,
  beforeLoad: guardRoute(['update:users', 'update:users:own']),
  loader: async ({ context: { queryClient }, params: { staffId } }) => {
    const staffData = await queryClient.ensureQueryData(staffQueryOptions(staffId))
    return { staff: staffData }
  },
  pendingComponent: () => (
    <div className='space-y-8'>
      <StaffHeader />
      <StaffFormSkeleton />
    </div>
  ),
})

function RouteComponent() {
  const { queryClient } = Route.useRouteContext()

  const { staff } = useLoaderData({ from: Route.id })

  return (
    <div className='space-y-8'>
      <StaffHeader />
      <StaffForm queryClient={queryClient} staff={staff} />
    </div>
  )
}
