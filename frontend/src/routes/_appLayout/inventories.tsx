import { createFileRoute } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { InventoriesTable } from '@/components/pages/inventories/table'
import { Button } from '@/components/ui/button'

// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_appLayout/inventories')({
  component: Inventories,
})

function Inventories() {
  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-semibold text-2xl'>Inventories</h1>
        <Button>
          <PlusIcon />
          Create a new inventory
        </Button>
      </div>
      <InventoriesTable data={[]} />
    </div>
  )
}
