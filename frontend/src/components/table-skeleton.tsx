import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type TableSkeletonProps = {
  cells: number
}

export const TableSkeleton = ({ cells = 4 }: TableSkeletonProps) => {
  const colWidth = `${100 / cells}%`

  return (
    <Card>
      <CardHeader className='p'>
        <Skeleton className='h-9 w-64 rounded-lg' />
      </CardHeader>
      <CardContent>
        <Table className='w-full' style={{ tableLayout: 'fixed', width: '100%' }}>
          <TableHeader className='sticky top-0 z-10'>
            <TableRow>
              {Array.from({ length: cells }).map((_, cellIndex) => {
                const key = `header-cell-${cellIndex}`
                return (
                  <TableHead key={key} style={{ width: colWidth }}>
                    <Skeleton className='h-5 w-2/3' />
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 6 }).map((_, rowIndex) => {
              const key = `body-row-${rowIndex}`
              return (
                <TableRow key={key}>
                  {Array.from({ length: cells }).map((__, bodyCellIndex) => {
                    const cellKey = `body-cell-${bodyCellIndex}`
                    return (
                      <TableCell key={cellKey} style={{ width: colWidth }}>
                        <Skeleton className='h-8 w-2/3' />
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
