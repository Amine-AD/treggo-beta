import { createFileRoute } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { CustomersTable } from '@/components/pages/customers/table'
import { Button } from '@/components/ui/button'

// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_appLayout/customers')({
  component: Customers,
})

function Customers() {
  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-semibold text-2xl'>Customers</h1>
        <Button>
          <PlusIcon />
          Create a new customer
        </Button>
      </div>
      <CustomersTable data={[]} />
    </div>
  )
}
