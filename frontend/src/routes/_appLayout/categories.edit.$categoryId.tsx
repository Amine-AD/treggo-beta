import { queryOptions } from '@tanstack/react-query'
import { createFileRoute, useLoaderData } from '@tanstack/react-router'
import { getCategoryById } from '@/apis/categories'
import { CategoryForm } from '@/components/pages/categories/forms/CategoryForm'
import { CategoryFormSkeleton } from '@/components/pages/categories/Skeleton/CategoryFormSkeleton'
import { guardRoute } from '@/lib/guard-route'

const CategoryHeader = () => (
  <div>
    <h1 className='font-medium text-2xl'>Edit a category</h1>
    <p className='mt-2 text-muted-foreground'>
      Categories help organize your products and make them easier for customers to find
    </p>
  </div>
)

export const categoryQueryOptions = (categoryId: string) =>
  queryOptions({
    queryKey: ['categories', categoryId],
    queryFn: () => getCategoryById(categoryId),
    staleTime: 30 * 60 * 1000, // 30 minutes
  })

export const Route = createFileRoute('/_appLayout/categories/edit/$categoryId')({
  component: RouteComponent,
  beforeLoad: guardRoute(['update:categories', 'update:categories:own']),
  loader: async ({ context: { queryClient }, params: { categoryId } }) => {
    const categoryData = await queryClient.ensureQueryData(categoryQueryOptions(categoryId))
    return { category: categoryData }
  },
  pendingComponent: () => (
    <div className='space-y-8'>
      <CategoryHeader />
      <CategoryFormSkeleton />
    </div>
  ),
})

function RouteComponent() {
  const { queryClient } = Route.useRouteContext()

  const { category } = useLoaderData({ from: Route.id })

  return (
    <div className='space-y-8'>
      <CategoryHeader />
      <CategoryForm category={category} queryClient={queryClient} />
    </div>
  )
}
