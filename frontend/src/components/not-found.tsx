import { IconArrowLeft } from '@tabler/icons-react'
import { Link, useRouter } from '@tanstack/react-router'
import { Button } from './ui/button'

export function NotFound() {
  const router = useRouter()

  const handleGoBack = () => {
    router.history.back()
  }

  return (
    <main className='flex min-h-screen flex-col items-center justify-center text-center'>
      <h1 className='mb-4 font-semibold text-9xl leading-none'>404</h1>
      <h2 className='mb-3 font-semibold text-2xl'>Page Not Found</h2>
      <p className='max-w-md text-lg/relaxed'>
        The page you are looking for doesn't exist or has been moved to another location.
      </p>
      <div className='mt-6 flex items-center justify-center gap-4 md:mt-8'>
        <Button onClick={handleGoBack} variant='outline'>
          <IconArrowLeft /> Go Back
        </Button>
        <Button asChild>
          <Link to='/dashboard'>Take Me Home</Link>
        </Button>
      </div>
    </main>
  )
}
