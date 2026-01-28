import { createFileRoute } from '@tanstack/react-router'
import { CategoryForm } from '@/components/pages/categories/forms/CategoryForm'
import { guardRoute } from '@/lib/guard-route'

export const Route = createFileRoute('/_appLayout/categories/create')({
  component: RouteComponent,
  beforeLoad: guardRoute('create:categories'),
})

function RouteComponent() {
  const { queryClient } = Route.useRouteContext()

  return (
    <div className='space-y-8'>
      <div>
        <h1 className='font-medium text-2xl'>Create a new category</h1>
        <p className='mt-2 text-muted-foreground'>
          Categories help organize your products and make them easier for customers to find
        </p>
      </div>
      <CategoryForm queryClient={queryClient} />
    </div>
  )
}
