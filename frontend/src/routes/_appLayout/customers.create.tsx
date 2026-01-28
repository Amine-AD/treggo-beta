import { createFileRoute } from '@tanstack/react-router'
import { CustomerForm } from '@/components/pages/customers/forms/CustomerForm'
import { guardRoute } from '@/lib/guard-route'

export const Route = createFileRoute('/_appLayout/customers/create')({
  component: RouteComponent,
  beforeLoad: guardRoute('create:customers'),
})

function RouteComponent() {
  const { queryClient } = Route.useRouteContext()

  return (
    <div className='space-y-8'>
      <div>
        <h1 className='font-medium text-2xl'>Create a new Customer</h1>
        <p className='mt-2 text-muted-foreground'>
          Cupidatat id in consequat consequat pariatur anim aliqua proident consequat amet deserunt
          deserunt do eu. In sit aliqua adipisicing et dolore culpa.
        </p>
      </div>
      <CustomerForm queryClient={queryClient} />
    </div>
  )
}
