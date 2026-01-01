import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export const CustomerFormSkeleton = () => {
  return (
    <Card className='mx-auto w-full max-w-lg'>
      <CardHeader>
        <Skeleton className='h-6 w-1/3' />
        <Skeleton className='h-4 w-2/3' />
      </CardHeader>
      <CardContent className='space-y-7'>
        <div className='space-y-3'>
          <Skeleton className='h-5 w-1/4' />
          <Skeleton className='h-9 w-full' />
        </div>
        <div className='space-y-3'>
          <Skeleton className='h-5 w-1/4' />
          <Skeleton className='h-9 w-full' />
        </div>
        <div className='space-y-3'>
          <Skeleton className='h-5 w-1/4' />
          <Skeleton className='h-9 w-full' />
        </div>
        <div className='space-y-3'>
          <Skeleton className='h-5 w-1/4' />
          <Skeleton className='h-9 w-full' />
        </div>
      </CardContent>
      <CardFooter className='space-x-3'>
        <Skeleton className='h-9 w-20' />
        <Skeleton className='h-9 w-20' />
      </CardFooter>
    </Card>
  )
}
