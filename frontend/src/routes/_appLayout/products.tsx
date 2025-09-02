import { createFileRoute } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { ProductsTable } from '@/components/pages/products/table'
import { Button } from '@/components/ui/button'

// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_appLayout/products')({
  component: Products,
})

function Products() {
  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-semibold text-2xl'>Products</h1>
        <Button>
          <PlusIcon />
          Create a new product
        </Button>
      </div>
      <ProductsTable data={[]} />
    </div>
  )
}
