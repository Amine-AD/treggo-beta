import { type TProductWithCategory } from '@backend/src/db/schemas/product-schemas'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { ActionComponent } from './action-component'

const statusStyle = (val: string) => {
  switch (val) {
    case 'published':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'

    case 'draft':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400'

    case 'stopped':
      return 'bg-red-500/10 text-red-600 dark:text-red-400'

    default:
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
  }
}

const stockStyle = (currentStock: number, lowStock: number) => {
  switch (true) {
    case currentStock > lowStock:
      return 'bg-emerald-500'

    case currentStock === lowStock:
      return 'bg-yellow-500'

    default:
      return 'bg-destructive'
  }
}

export const columns: ColumnDef<TProductWithCategory>[] = [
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
    header: 'Product name',
    cell: ({ row }) => {
      const imageUrl = row.original.images?.[0] || '/images/placeholder.png'
      return (
        <div className='flex w-fit items-center gap-3'>
          <div className='aspect-square size-11 overflow-hidden rounded-sm border border-input bg-muted'>
            <img alt={row.original.name} className='size-full object-cover' src={imageUrl} />
          </div>
          <div className='space-y-1'>
            <p className='capitalize'>{row.original.name}</p>
            <p className='text-muted-foreground'>{row.original.sku}</p>
          </div>
        </div>
      )
    },
    enableHiding: false,
  },
  {
    accessorKey: 'barcode',
    header: 'Barcode',
    cell: ({ row }) => <div className='w-fit'>{row.original.barcode || '-'}</div>,
  },
  {
    accessorKey: 'categoryName',
    header: 'Category',
    cell: ({ row }) => (
      <Badge className='text-muted-foreground capitalize' variant={'secondary'}>
        {row.original.categoryName}
      </Badge>
    ),
  },
  {
    accessorKey: 'quantityInStock',
    header: 'Stock',
    cell: ({ row }) => {
      const currentStock = row.original.quantityInStock
      const lowStock = row.original.lowStockThreshold

      const isOutOfStock = currentStock === 0

      return (
        <div className='w-32 space-y-1'>
          <p>
            {currentStock} unit
            {isOutOfStock && <span>{` . ${isOutOfStock ? 'Out of Stock' : ''}`}</span>}
          </p>
          <Progress
            className='h-1.5 w-full bg-white/10'
            indicatorClassName={stockStyle(currentStock, lowStock)}
            value={currentStock}
          />
        </div>
      )
    },
  },
  {
    accessorKey: 'price',
    header: 'Price',
    cell: ({ row }) => {
      const price = new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(
        row.original.price
      )
      return <div className='w-32'>{price}</div>
    },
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
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ row }) => <div className='w-32'>{format(new Date(row.original.createdAt), 'PP')}</div>,
  },
  {
    id: 'actions',
    cell: ({ row }) => <ActionComponent product={row.original} />,
  },
]
