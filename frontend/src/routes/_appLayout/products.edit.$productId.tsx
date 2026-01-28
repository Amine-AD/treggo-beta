import { queryOptions } from '@tanstack/react-query'
import { createFileRoute, useLoaderData } from '@tanstack/react-router'
import { getProductById } from '@/apis/products'
import { ProductForm } from '@/components/pages/products/forms/ProductForm'
import { ProductFormSkeleton } from '@/components/pages/products/Skeleton/ProductFormSkeleton'
import { guardRoute } from '@/lib/guard-route'

const ProductHeader = () => (
  <div>
    <h1 className='font-medium text-2xl'>Edit a product</h1>
    <p className='mt-2 text-muted-foreground'>
      Products help organize your products and make them easier for customers to find
    </p>
  </div>
)

export const productQueryOptions = (productId: string) =>
  queryOptions({
    queryKey: ['products', productId],
    queryFn: () => getProductById(productId),
    staleTime: 30 * 60 * 1000, // 30 minutes
  })

export const Route = createFileRoute('/_appLayout/products/edit/$productId')({
  component: RouteComponent,
  beforeLoad: guardRoute(['update:products', 'update:products:own']),
  loader: async ({ context: { queryClient }, params: { productId } }) => {
    const productData = await queryClient.ensureQueryData(productQueryOptions(productId))
    return { product: productData }
  },
  pendingComponent: () => (
    <div className='space-y-8'>
      <ProductHeader />
      <ProductFormSkeleton />
    </div>
  ),
})

function RouteComponent() {
  const { queryClient } = Route.useRouteContext()

  const { product } = useLoaderData({ from: Route.id })

  return (
    <div className='space-y-8'>
      <ProductHeader />
      <ProductForm product={product} queryClient={queryClient} />
    </div>
  )
}
