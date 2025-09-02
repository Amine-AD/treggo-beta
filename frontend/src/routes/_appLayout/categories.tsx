import { createFileRoute } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { CategoriesTable } from '@/components/pages/categories/table'
import { Button } from '@/components/ui/button'

// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_appLayout/categories')({
  component: Categories,
})

function Categories() {
  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-semibold text-2xl'>Categories</h1>
        <Button>
          <PlusIcon />
          Create a new wareHouse
        </Button>
      </div>
      <CategoriesTable data={[]} />
    </div>
  )
}
