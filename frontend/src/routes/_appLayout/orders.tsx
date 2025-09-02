import { createFileRoute } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { OrdersTable } from '@/components/pages/orders/table'
import { Button } from '@/components/ui/button'

// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_appLayout/orders')({
  component: Orders,
})

function Orders() {
  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-semibold text-2xl'>Orders</h1>
        <Button>
          <PlusIcon />
          Create a new order
        </Button>
      </div>
      <OrdersTable data={[]} />
    </div>
  )
}
