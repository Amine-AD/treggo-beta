import { type TUser } from '@backend/src/db/schemas/user-schemas'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ActionComponent } from '@/components/pages/staff/table/action-component'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'

export const columns: ColumnDef<TUser>[] = [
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
    header: 'Staff name',
    cell: ({ row }) => {
      return <div className='w-fit capitalize'>{row.original.name}</div>
    },
    enableHiding: false,
  },
  {
    accessorKey: 'email',
    header: 'Email',
    cell: ({ row }) => <div>{row.original?.email ?? '-'}</div>,
  },
  {
    accessorKey: 'phoneNumber',
    header: 'Phone Number',
    cell: ({ row }) => <div className='w-32'>{row.original?.phoneNumber ?? '-'}</div>,
  },
  {
    accessorKey: 'role',
    header: 'Role',
    cell: ({ row }) => {
      const role = row.original.role.split('_')[1]
      return (
        <Badge className='px-1.5 text-muted-foreground capitalize' variant={'secondary'}>
          {role}
        </Badge>
      )
    },
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ row }) => <div className='w-32'>{format(new Date(row.original.createdAt), 'PP')}</div>,
  },
  {
    id: 'actions',
    cell: ({ row }) => <ActionComponent staff={row.original} />,
  },
]
