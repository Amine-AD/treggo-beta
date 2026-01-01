import { TPagination } from '@backend/src/helper/shared-types'
import { useNavigate } from '@tanstack/react-router'
import type { Table } from '@tanstack/react-table'
import { ChevronLeftIcon, ChevronRight, ChevronsLeftIcon, ChevronsRight } from 'lucide-react'
import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Route } from '@/routes/_appLayout/categories.index'

interface DataTablePaginationProps<TData> {
  table: Table<TData>
  pagination: TPagination
  isLoading?: boolean
}

export function DataTablePagination<TData>({
  table,
  pagination,
  isLoading,
}: DataTablePaginationProps<TData>) {
  const navigate = useNavigate({ from: Route.fullPath })

  const id = useId()

  const handlePageSizeChange = (newSize: number) => {
    navigate({
      search: prev => ({
        ...prev,
        pageSize: newSize,
        page: 1,
      }),
      replace: true,
    })
  }

  const goToPage = (page: number) => {
    navigate({
      search: prev => ({
        ...prev,
        page,
      }),
      replace: true,
    })
  }

  return (
    <div className='flex w-full items-center justify-between px-4'>
      <div className='hidden flex-1 text-muted-foreground text-sm lg:flex'>
        <span>
          {table.getFilteredSelectedRowModel().rows.length} of {pagination.total} row(s) selected.
        </span>
      </div>
      <div className='flex w-full items-center gap-8 lg:w-fit'>
        <div className='hidden items-center gap-2 lg:flex'>
          <Label className='font-medium text-sm' htmlFor={id}>
            Rows per page
          </Label>
          <Select
            disabled={isLoading}
            onValueChange={value => handlePageSizeChange(Number(value))}
            value={`${pagination.pageSize}`}
          >
            <SelectTrigger className='w-20' id={id} size='sm'>
              <SelectValue placeholder={table.getState().pagination.pageSize} />
            </SelectTrigger>
            <SelectContent side='top'>
              {[10, 20, 30, 40, 50].map(pageSize => (
                <SelectItem key={pageSize} value={pageSize.toString()}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className='flex w-fit items-center justify-center font-medium text-sm'>
          Page {pagination.page} of {pagination.totalPages}
        </div>
        <div className='ml-auto flex items-center gap-2 lg:ml-0'>
          <Button
            className='hidden h-8 w-8 p-0 lg:flex'
            disabled={!pagination.hasPreviousPage || isLoading}
            onClick={() => goToPage(1)}
            variant='outline'
          >
            <span className='sr-only'>Go to first page</span>
            <ChevronsLeftIcon />
          </Button>
          <Button
            className='size-8'
            disabled={!pagination.hasPreviousPage || isLoading}
            onClick={() => goToPage(pagination.page - 1)}
            size='icon'
            variant='outline'
          >
            <span className='sr-only'>Go to previous page</span>
            <ChevronLeftIcon />
          </Button>
          <Button
            className='size-8'
            disabled={!pagination.hasNextPage || isLoading}
            onClick={() => goToPage(pagination.page + 1)}
            size='icon'
            variant='outline'
          >
            <span className='sr-only'>Go to next page</span>
            <ChevronRight />
          </Button>
          <Button
            className='hidden size-8 lg:flex'
            disabled={!pagination.hasNextPage || isLoading}
            onClick={() => goToPage(pagination.totalPages)}
            size='icon'
            variant='outline'
          >
            <span className='sr-only'>Go to last page</span>
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  )
}
