import { createFileRoute } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { StaffTable } from '@/components/pages/staff/table'
import { Button } from '@/components/ui/button'

// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_appLayout/staff')({
  component: Staff,
})

function Staff() {
  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='font-semibold text-2xl'>Staff</h1>
        <Button>
          <PlusIcon />
          Create a new staff
        </Button>
      </div>
      <StaffTable data={[]} />
    </div>
  )
}
