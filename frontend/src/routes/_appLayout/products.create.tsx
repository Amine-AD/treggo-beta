import { createFileRoute } from '@tanstack/react-router'
import { ProductForm } from '@/components/pages/products/forms/ProductForm'
import { guardRoute } from '@/lib/guard-route'

export const Route = createFileRoute('/_appLayout/products/create')({
  component: RouteComponent,
  beforeLoad: guardRoute('create:products'),
})

function RouteComponent() {
  const { queryClient } = Route.useRouteContext()

  return (
    <div className='space-y-8'>
      <div>
        <h1 className='font-medium text-2xl'>Create a new product</h1>
        <p className='mt-2 text-muted-foreground'>
          Lorem duis esse sit cillum aliqua incididunt Lorem. Sit aliqua sit voluptate incididunt
          magna.
        </p>
      </div>
      <ProductForm queryClient={queryClient} />
    </div>
  )
}
