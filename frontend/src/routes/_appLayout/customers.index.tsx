import {
  type FrontendQuerySchema,
  frontendQuerySchema,
} from '@backend/src/helper/schema-validation'
import { IconDownload, IconTriangleSquareCircle } from '@tabler/icons-react'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { getCustomers } from '@/apis/customers'
import { ButtonSkeleton } from '@/components/button-skeleton'
import { EmptyState } from '@/components/empty-state'
import { ErrorComponent } from '@/components/error-component'
import { CustomersTable } from '@/components/pages/customers/table'
import { TableSkeleton } from '@/components/table-skeleton'
import { TitleSkeleton } from '@/components/title-skeleton'
import { Button } from '@/components/ui/button'
import { guardRoute } from '@/lib/guard-route'

export const customersQueryOptions = (params: FrontendQuerySchema) =>
  queryOptions({
    queryKey: ['customers', params],
    queryFn: () => getCustomers(params),
    staleTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    placeholderData: previousData => previousData,
  })

export const Route = createFileRoute('/_appLayout/customers/')({
  component: CustomersPage,
  beforeLoad: guardRoute(['view:customers', 'view:customers:own']),
  validateSearch: frontendQuerySchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) => ({
    data: queryClient.ensureQueryData(customersQueryOptions(deps)),
  }),
})

function CustomersPage() {
  const searchParams = Route.useSearch()

  const { data, isFetching, isLoading, isError, error } = useQuery(
    customersQueryOptions(searchParams)
  )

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
        description="You haven't created any customers yet. Get started by creating your first customer."
        icon={IconTriangleSquareCircle}
        title='No Customers Yet'
      >
        <div className='flex gap-2'>
          <Button>
            <PlusIcon />
            Create Customer
          </Button>
          <Button variant='outline'>
            <IconDownload />
            Import Customer
          </Button>
        </div>
      </EmptyState>
    )
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-medium text-2xl'>Customers List</h1>
        <Button asChild>
          <Link to='/customers/create'>
            <PlusIcon />
            Create a customer
          </Link>
        </Button>
      </div>
      <CustomersTable data={data.data} isLoading={isFetching} pagination={data.pagination} />
    </div>
  )
}
