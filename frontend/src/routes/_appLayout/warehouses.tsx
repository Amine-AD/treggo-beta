import { createFileRoute } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { WarehousesTable } from '@/components/pages/warehouses/table'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/_appLayout/warehouses')({
  component: Warehouses,
})

function Warehouses() {
  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-semibold text-2xl'>Warehouses</h1>
        <Button>
          <PlusIcon />
          Create a new wareHouse
        </Button>
      </div>
      <WarehousesTable data={[]} />
    </div>
  )
}
