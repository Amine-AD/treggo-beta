import { type TCategory } from '@backend/src/db/schemas/category-schemas'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ActionComponent } from '@/components/pages/categories/table/action-component'
import { Checkbox } from '@/components/ui/checkbox'

export const columns: ColumnDef<TCategory>[] = [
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
    header: 'Category name',
    cell: ({ row }) => {
      return <div className='w-fit capitalize'>{row.original.name}</div>
    },
    enableHiding: false,
  },
  {
    accessorKey: 'products',
    header: 'Products',
    cell: () => <div className='w-32'>123</div>,
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ row }) => <div className='w-32'>{format(new Date(row.original.createdAt), 'PP')}</div>,
  },
  {
    id: 'actions',
    cell: ({ row }) => <ActionComponent category={row.original} />,
  },
]
