import { createFileRoute } from '@tanstack/react-router'
import { StaffForm } from '@/components/pages/staff/forms/StaffForm'
import { guardRoute } from '@/lib/guard-route'

export const Route = createFileRoute('/_appLayout/staff-list/create')({
  component: RouteComponent,
  beforeLoad: guardRoute('create:users'),
})

function RouteComponent() {
  const { queryClient } = Route.useRouteContext()

  return (
    <div className='space-y-8'>
      <div>
        <h1 className='font-medium text-2xl'>Create a new staff</h1>
        <p className='mt-2 text-muted-foreground'>
          Staff help managing your store, products and orders.
        </p>
      </div>
      <StaffForm queryClient={queryClient} />
    </div>
  )
}
