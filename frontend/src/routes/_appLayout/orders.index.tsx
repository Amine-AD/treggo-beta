import {
  type FrontendQuerySchema,
  frontendQuerySchema,
} from '@backend/src/helper/schema-validation'
import { IconDownload, IconTriangleSquareCircle } from '@tabler/icons-react'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { getOrders } from '@/apis/orders'
import { ButtonSkeleton } from '@/components/button-skeleton'
import { EmptyState } from '@/components/empty-state'
import { ErrorComponent } from '@/components/error-component'
import { OrdersTable } from '@/components/pages/orders/table'
import { TableSkeleton } from '@/components/table-skeleton'
import { TitleSkeleton } from '@/components/title-skeleton'
import { Button } from '@/components/ui/button'
import { guardRoute } from '@/lib/guard-route'

export const ordersQueryOptions = (params: FrontendQuerySchema) =>
  queryOptions({
    queryKey: ['orders', params],
    queryFn: () => getOrders(params),
    staleTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    placeholderData: previousData => previousData,
  })

export const Route = createFileRoute('/_appLayout/orders/')({
  component: OrdersPage,
  beforeLoad: guardRoute(['view:orders', 'view:orders:own']),
  validateSearch: frontendQuerySchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) => ({
    data: queryClient.ensureQueryData(ordersQueryOptions(deps)),
  }),
})

function OrdersPage() {
  const searchParams = Route.useSearch()

  const { data, isFetching, isLoading, isError, error } = useQuery(ordersQueryOptions(searchParams))

  if (isError) {
    return <ErrorComponent error={error} />
  }

  if (isLoading || !data) {
    return (
      <div className='space-y-6'>
        <div className='flex items-center justify-between'>
          <TitleSkeleton />
          <ButtonSkeleton />
        </div>
        <TableSkeleton cells={3} />
      </div>
    )
  }

  if (data.data.length === 0 && !!searchParams) {
    return (
      <EmptyState
        className='mt-24'
        description="You haven't created any orders yet. Get started by creating your first order."
        icon={IconTriangleSquareCircle}
        title='No Orders Yet'
      >
        <div className='flex gap-2'>
          <Link to='/orders/create'>
            <Button>
              <PlusIcon />
              Create Order
            </Button>
          </Link>
          <Button variant='outline'>
            <IconDownload />
            Import Orders
          </Button>
        </div>
      </EmptyState>
    )
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-medium text-2xl'>Orders List</h1>
        <Button asChild>
          <Link to='/orders/create'>
            <PlusIcon />
            Create Order
          </Link>
        </Button>
      </div>
      <OrdersTable data={data.data} isLoading={isFetching} pagination={data.pagination} />
    </div>
  )
}
