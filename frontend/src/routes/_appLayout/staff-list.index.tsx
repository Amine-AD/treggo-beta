import {
  type FrontendQuerySchema,
  frontendQuerySchema,
} from '@backend/src/helper/schema-validation'
import { IconDownload, IconTriangleSquareCircle } from '@tabler/icons-react'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { getUsers } from '@/apis/users'
import { ButtonSkeleton } from '@/components/button-skeleton'
import { EmptyState } from '@/components/empty-state'
import { ErrorComponent } from '@/components/error-component'
import { StaffListTable } from '@/components/pages/staff/table'
import { TableSkeleton } from '@/components/table-skeleton'
import { TitleSkeleton } from '@/components/title-skeleton'
import { Button } from '@/components/ui/button'
import { guardRoute } from '@/lib/guard-route'

export const staffQueryOptions = (params: FrontendQuerySchema) =>
  queryOptions({
    queryKey: ['staff-list', params],
    queryFn: () => getUsers(params),
    staleTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    placeholderData: previousData => previousData,
  })

export const Route = createFileRoute('/_appLayout/staff-list/')({
  component: StaffPage,
  beforeLoad: guardRoute(['view:users', 'view:users:own']),
  validateSearch: frontendQuerySchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) => ({
    data: queryClient.ensureQueryData(staffQueryOptions(deps)),
  }),
})

function StaffPage() {
  const searchParams = Route.useSearch()

  const { data, isFetching, isLoading, isError, error } = useQuery(staffQueryOptions(searchParams))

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
        description="You haven't created any staff yet. Get started by creating your first staff."
        icon={IconTriangleSquareCircle}
        title='No Staff Yet'
      >
        <div className='flex gap-2'>
          <Button>
            <PlusIcon />
            Create Staff
          </Button>
          <Button variant='outline'>
            <IconDownload />
            Import Staff
          </Button>
        </div>
      </EmptyState>
    )
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-medium text-2xl'>Staff List</h1>
        <Button asChild>
          <Link to='/staff-list/create'>
            <PlusIcon />
            Create a Staff
          </Link>
        </Button>
      </div>
      <StaffListTable data={data.data} isLoading={isFetching} pagination={data.pagination} />
    </div>
  )
}
