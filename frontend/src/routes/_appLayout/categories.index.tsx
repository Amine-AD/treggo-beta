import {
  type FrontendQuerySchema,
  frontendQuerySchema,
} from '@backend/src/helper/schema-validation'
import { IconDownload, IconTriangleSquareCircle } from '@tabler/icons-react'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { getCategories } from '@/apis/categories'
import { ButtonSkeleton } from '@/components/button-skeleton'
import { Can } from '@/components/can'
import { EmptyState } from '@/components/empty-state'
import { ErrorComponent } from '@/components/error-component'
import { CategoriesTable } from '@/components/pages/categories/table'
import { TableSkeleton } from '@/components/table-skeleton'
import { TitleSkeleton } from '@/components/title-skeleton'
import { Button } from '@/components/ui/button'
import { guardRoute } from '@/lib/guard-route'

export const categoriesQueryOptions = (params: FrontendQuerySchema) =>
  queryOptions({
    queryKey: ['categories', params],
    queryFn: () => getCategories(params),
    staleTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    placeholderData: previousData => previousData,
  })

export const Route = createFileRoute('/_appLayout/categories/')({
  component: CategoriesPage,
  beforeLoad: guardRoute(['view:categories', 'view:categories:own']),
  validateSearch: frontendQuerySchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) => ({
    data: queryClient.ensureQueryData(categoriesQueryOptions(deps)),
  }),
})

function CategoriesPage() {
  const searchParams = Route.useSearch()

  const { data, isFetching, isLoading, isError, error } = useQuery(
    categoriesQueryOptions(searchParams)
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
        description="You haven't created any categories yet. Get started by creating your first category."
        icon={IconTriangleSquareCircle}
        title='No Categories Yet'
      >
        <div className='flex gap-2'>
          <Button>
            <PlusIcon />
            Create Category
          </Button>
          <Button variant='outline'>
            <IconDownload />
            Import Category
          </Button>
        </div>
      </EmptyState>
    )
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-medium text-2xl'>Categories List</h1>
        <Can permission={['create:categories']}>
          <Button asChild>
            <Link to='/categories/create'>
              <PlusIcon />
              Create a category
            </Link>
          </Button>
        </Can>
      </div>
      <CategoriesTable data={data.data} isLoading={isFetching} pagination={data.pagination} />
    </div>
  )
}
