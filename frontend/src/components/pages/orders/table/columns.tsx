import { type TOrderWithItemsAndCustomerSelect } from '@backend/src/db/schemas/order-schemas'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { ActionComponent } from './action-component'

const statusStyle = (val: string) => {
  switch (val) {
    case 'pending':
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400'

    case 'processing':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400'

    case 'ready':
      return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'

    case 'out for delivery':
      return 'bg-purple-500/10 text-purple-600 dark:text-purple-400'

    case 'delivered':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'

    case 'canceled':
      return 'bg-red-500/10 text-red-600 dark:text-red-400'

    case 'rejected':
      return 'bg-red-500/10 text-red-600 dark:text-red-400'

    case 'partially delivered':
      return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400'

    default:
      return 'bg-slate-500/10 text-slate-600 dark:text-slate-400'
  }
}

const formatDeliveryDate = (status: string, date: string | null) => {
  if (date) {
    return format(new Date(date), 'PP')
  }

  // Fallback labels when deliveredAt is null
  const fallbacks: Record<string, string> = {
    pending: 'Pending Approval',
    processing: 'Picking Items...',
    ready: 'Ready for Driver',
    'out for delivery': 'On the Truck',
    canceled: 'Order Void',
    rejected: 'Refused by Client',
    'partially delivered': 'Incomplete',
    delivered: 'TBD',
  }

  return <span className='text-slate-400'>{fallbacks[status]}</span>
}

export const columns: ColumnDef<TOrderWithItemsAndCustomerSelect>[] = [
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
  // {
  //   accessorKey: 'name',
  //   header: 'Product name',
  //   cell: ({ row }) => {
  //     const imageUrl = row.original.images?.[0] || '/images/placeholder.png'
  //     return (
  //       <div className='flex w-fit items-center gap-3'>
  //         <div className='aspect-square size-11 overflow-hidden rounded-sm border border-input bg-muted'>
  //           <img alt={row.original.name} className='size-full object-cover' src={imageUrl} />
  //         </div>
  //         <p className='capitalize'>{row.original.name}</p>
  //       </div>
  //     )
  //   },
  //   enableHiding: false,
  // },
  {
    accessorKey: 'orderNumber',
    header: 'Order no.',
    cell: ({ row }) => {
      return <div className='w-fit'>{row.original.orderNumber}</div>
    },
    enableHiding: false,
  },
  {
    accessorKey: 'customer.name',
    header: 'Customer',
    cell: ({ row }) => <div className='w-fit'>{row.original.customer.name}</div>,
  },
  {
    accessorKey: 'customer.phone',
    header: 'Phone',
    cell: ({ row }) => <div className='w-fit'>{row.original.customer.phone}</div>,
  },
  {
    accessorKey: 'city',
    header: 'City',
    cell: ({ row }) => <div className='w-fit'>{row.original.city}</div>,
  },
  {
    accessorKey: 'address',
    header: 'Address',
    cell: ({ row }) => <div className='w-fit'>{row.original.address}</div>,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.status
      return <Badge className={cn('capitalize', statusStyle(status))}>{status}</Badge>
    },
  },
  {
    accessorKey: 'deliveredAt',
    header: 'Delivered At',
    cell: ({ row }) => {
      const deliveredAt = row.original.deliveredAt
      const status = row.original.status

      return (
        <Badge className='text-muted-foreground capitalize' variant={'secondary'}>
          {formatDeliveryDate(status, deliveredAt)}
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
    cell: ({ row }) => <ActionComponent order={row.original} />,
  },
]
