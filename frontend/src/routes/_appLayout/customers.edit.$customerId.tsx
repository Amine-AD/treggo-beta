import { queryOptions } from '@tanstack/react-query'
import { createFileRoute, useLoaderData } from '@tanstack/react-router'
import { getCustomerById } from '@/apis/customers'
import { CustomerForm } from '@/components/pages/customers/forms/CustomerForm'
import { CustomerFormSkeleton } from '@/components/pages/customers/Skeleton/CustomerFormSkeleton'
import { guardRoute } from '@/lib/guard-route'

const CustomerHeader = () => (
  <div>
    <h1 className='font-medium text-2xl'>Edit a customer</h1>
    <p className='mt-2 text-muted-foreground'>
      Customers help organize your products and make them easier for customers to find
    </p>
  </div>
)

export const customerQueryOptions = (customerId: string) =>
  queryOptions({
    queryKey: ['customers', customerId],
    queryFn: () => getCustomerById(customerId),
    staleTime: 30 * 60 * 1000, // 30 minutes
  })

export const Route = createFileRoute('/_appLayout/customers/edit/$customerId')({
  component: RouteComponent,
  beforeLoad: guardRoute(['update:customers', 'update:customers:own']),
  loader: async ({ context: { queryClient }, params: { customerId } }) => {
    const customerData = await queryClient.ensureQueryData(customerQueryOptions(customerId))
    return { customer: customerData }
  },
  pendingComponent: () => (
    <div className='space-y-8'>
      <CustomerHeader />
      <CustomerFormSkeleton />
    </div>
  ),
})

function RouteComponent() {
  const { queryClient } = Route.useRouteContext()

  const { customer } = useLoaderData({ from: Route.id })

  return (
    <div className='space-y-8'>
      <CustomerHeader />
      <CustomerForm customer={customer} queryClient={queryClient} />
    </div>
  )
}
