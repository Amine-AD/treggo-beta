import { type TOrderWithItemsAndCustomerSelect } from '@backend/src/db/schemas/order-schemas'
import { type TPagination } from '@backend/src/helper/shared-types'
import { useNavigate } from '@tanstack/react-router'
import {
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  OnChangeFn,
  PaginationState,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table'
import * as React from 'react'
import { DataTablePagination } from '@/components/table/data-table-pagination'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Loader } from '@/components/ui/loader'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Route } from '@/routes/_appLayout/orders.index'
import { columns } from './columns'
import { DataTableToolbar } from './data-table-toolbar'

export function OrdersTable({
  data,
  pagination,
  isLoading,
}: {
  data: TOrderWithItemsAndCustomerSelect[]
  pagination: TPagination
  isLoading: boolean
}) {
  const navigate = useNavigate({ from: Route.fullPath })
  // const search = Route.useSearch()

  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])

  const handlePaginationChange = React.useCallback<OnChangeFn<PaginationState>>(
    updaterOrValue => {
      const currentState: PaginationState = {
        pageIndex: pagination.page - 1,
        pageSize: pagination.pageSize,
      }

      const newState =
        typeof updaterOrValue === 'function' ? updaterOrValue(currentState) : updaterOrValue

      // Update URL search params
      navigate({
        search: prev => ({
          ...prev,
          offset: newState.pageIndex + 1,
          limit: newState.pageSize,
        }),
        replace: true, // Don't clutter browser history
      })
    },
    [navigate, pagination.page, pagination.pageSize]
  )

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination: {
        pageIndex: pagination.page - 1,
        pageSize: pagination.pageSize,
      },
    },
    pageCount: pagination.totalPages,
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
    getRowId: row => row.id.toString(),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: handlePaginationChange,
    getCoreRowModel: getCoreRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  return (
    <Card className='relative overflow-hidden py-6'>
      {isLoading && (
        <div className='absolute inset-0 z-20 flex items-center justify-center bg-background/50 backdrop-blur-sm'>
          <Loader />
        </div>
      )}
      <CardHeader>
        <DataTableToolbar table={table} />
      </CardHeader>
      <CardContent className=' p-0'>
        <div className='overflow-hidden'>
          <Table>
            <TableHeader className='sticky top-0 z-10 bg-muted'>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow className='!border-b-0' key={headerGroup.id}>
                  {headerGroup.headers.map(header => {
                    return (
                      <TableHead
                        className='overflow-hidden text-muted-foreground'
                        colSpan={header.colSpan}
                        key={header.id}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className='**:data-[slot=table-cell]:first:w-8'>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map(row => (
                  <TableRow
                    className='relative z-0'
                    data-state={row.getIsSelected() && 'selected'}
                    key={row.id}
                  >
                    {row.getVisibleCells().map(cell => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell className='h-24 text-center' colSpan={columns.length}>
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      {(pagination.hasNextPage || pagination.hasPreviousPage) && (
        <CardFooter>
          <DataTablePagination isLoading={isLoading} pagination={pagination} table={table} />
        </CardFooter>
      )}
    </Card>
  )
}
