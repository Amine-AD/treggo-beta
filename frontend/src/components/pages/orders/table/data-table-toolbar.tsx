import { IconSearch, IconX } from '@tabler/icons-react'
import { useNavigate } from '@tanstack/react-router'
import type { Table } from '@tanstack/react-table'
import { useDebounce } from '@uidotdev/usehooks'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Route } from '@/routes/_appLayout/categories.index'

interface DataTableToolbarProps<TData> {
  table: Table<TData>
}

export function DataTableToolbar<TData>({ table }: DataTableToolbarProps<TData>) {
  console.info(table)

  const navigate = useNavigate({ from: Route.fullPath })

  const searchParams = Route.useSearch()

  const [searchValue, setSearchValue] = useState(searchParams.search ?? '')

  const debouncedSearchTerm = useDebounce(searchValue, 1000)

  useEffect(() => {
    if (debouncedSearchTerm !== (searchParams.search ?? '')) {
      navigate({
        search: prev => ({
          ...prev,
          search: debouncedSearchTerm || undefined,
          page: undefined,
        }),
        // replace: true,
      })
    }
  }, [debouncedSearchTerm, navigate, searchParams.search])

  const isFiltered = !!searchParams.search

  const handleResetFilters = () => {
    setSearchValue('')
    navigate({
      search: {
        pageSize: undefined,
        page: undefined,
        search: undefined,
      },
      // replace: true,
    })
  }

  return (
    <div className='flex items-center justify-between'>
      <div className='flex flex-1 items-center gap-2'>
        <div className='relative'>
          <IconSearch className='-translate-y-1/2 absolute top-1/2 left-3 size-4 text-muted-foreground' />
          <Input
            className='w-[250px] pl-9 placeholder:text-muted-foreground'
            onChange={event => setSearchValue(event.target.value)}
            placeholder='Search by category name'
            value={searchValue}
          />
        </div>
        {/* {table.getColumn('status') && (
          <DataTableFacetedFilter
            column={table.getColumn('status')}
            title='Status'
            options={statuses}
          />
        )}
        {table.getColumn('priority') && (
          <DataTableFacetedFilter
            column={table.getColumn('priority')}
            title='Priority'
            options={priorities}
          />
        )} */}
        {isFiltered && (
          <Button onClick={handleResetFilters} variant='outline'>
            Reset
            <IconX className='ml-2 h-4 w-4' />
          </Button>
        )}
      </div>
    </div>
  )
}
