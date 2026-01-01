import { type TCustomer } from '@backend/src/db/schemas/customer-schemas'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ActionComponent } from '@/components/pages/customers/table/action-component'
import { Checkbox } from '@/components/ui/checkbox'

export const columns: ColumnDef<TCustomer>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <div className='flex items-center justify-center'>
        <Checkbox
          aria-label='Select all'
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={value => {
            table.toggleAllPageRowsSelected(!!value)
          }}
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className='flex items-center justify-center'>
        <Checkbox
          aria-label='Select row'
          checked={row.getIsSelected()}
          onCheckedChange={value => {
            row.toggleSelected(!!value)
          }}
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'name',
    header: 'Customer name',
    cell: ({ row }) => {
      return <div className='w-fit capitalize'>{row.original.name}</div>
    },
    enableHiding: false,
  },
  {
    accessorKey: 'address',
    header: 'Address',
    cell: ({ row }) => <div className='w-32 capitalize'>{row.original.address}</div>,
  },
  {
    accessorKey: 'city',
    header: 'City',
    cell: ({ row }) => <div className='w-32 capitalize'>{row.original.city}</div>,
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    cell: ({ row }) => <div className='w-32'>{row.original.phone}</div>,
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ row }) => <div className='w-32'>{format(new Date(row.original.createdAt), 'PP')}</div>,
  },
  {
    id: 'actions',
    cell: ({ row }) => <ActionComponent customer={row.original} />,
  },
]
