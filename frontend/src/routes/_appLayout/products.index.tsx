import {
  type FrontendQuerySchema,
  frontendQuerySchema,
} from '@backend/src/helper/schema-validation'
import { IconDownload, IconTriangleSquareCircle } from '@tabler/icons-react'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { getProducts } from '@/apis/products'
import { ButtonSkeleton } from '@/components/button-skeleton'
import { EmptyState } from '@/components/empty-state'
import { ErrorComponent } from '@/components/error-component'
import { ProductsTable } from '@/components/pages/products/table'
import { TableSkeleton } from '@/components/table-skeleton'
import { TitleSkeleton } from '@/components/title-skeleton'
import { Button } from '@/components/ui/button'
import { guardRoute } from '@/lib/guard-route'

export const productsQueryOptions = (params: FrontendQuerySchema) =>
  queryOptions({
    queryKey: ['products', params],
    queryFn: () => getProducts(params),
    staleTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    placeholderData: previousData => previousData,
  })

export const Route = createFileRoute('/_appLayout/products/')({
  component: ProductsPage,
  beforeLoad: guardRoute(['view:products', 'view:products:own']),
  validateSearch: frontendQuerySchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) => ({
    data: queryClient.ensureQueryData(productsQueryOptions(deps)),
  }),
})

function ProductsPage() {
  const searchParams = Route.useSearch()

  const { data, isFetching, isLoading, isError, error } = useQuery(
    productsQueryOptions(searchParams)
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
        description="You haven't created any products yet. Get started by creating your first product."
        icon={IconTriangleSquareCircle}
        title='No Products Yet'
      >
        <div className='flex gap-2'>
          <Link to='/products/create'>
            <Button>
              <PlusIcon />
              Create Product
            </Button>
          </Link>
          <Button variant='outline'>
            <IconDownload />
            Import Product
          </Button>
        </div>
      </EmptyState>
    )
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-medium text-2xl'>Products List</h1>
        <Button asChild>
          <Link to='/products/create'>
            <PlusIcon />
            Create Product
          </Link>
        </Button>
      </div>
      <ProductsTable data={data.data} isLoading={isFetching} pagination={data.pagination} />
    </div>
  )
}
