import { createFileRoute } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { InvoicesTable } from '@/components/pages/invoices/table'
import { Button } from '@/components/ui/button'

// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_appLayout/invoices')({
  component: Invoices,
})

function Invoices() {
  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-semibold text-2xl'>Invoices</h1>
        <Button>
          <PlusIcon />
          Create a new invoice
        </Button>
      </div>
      <InvoicesTable data={[]} />
    </div>
  )
}
