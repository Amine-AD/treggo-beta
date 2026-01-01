import { IconArrowLeft, IconExclamationCircle, IconRefresh } from '@tabler/icons-react'
import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { Link, useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'
import { getErrorCode, getFriendlyErrorContent } from '@/lib/api-error-utils'
import { Alert, AlertDescription, AlertTitle } from './ui/alert'
import { Button } from './ui/button'

export function ErrorComponent({ error }: { error: Error }) {
  const router = useRouter()
  const isDev = process.env.NODE_ENV === 'production'

  const queryClientErrorBoundary = useQueryErrorResetBoundary()

  useEffect(() => {
    queryClientErrorBoundary.reset()
  }, [queryClientErrorBoundary])

  if (isDev) {
    return (
      <div className='mx-auto max-w-4xl p-8 md:p-16'>
        <Alert className='px-6 py-6' variant='destructive'>
          <IconExclamationCircle />
          <AlertTitle>Error Message:</AlertTitle>
          <AlertDescription>
            <p>{error.message}</p>
            <h3 className='mt-3 mb-1 font-semibold'>Stack Trace:</h3>
            <pre className='overflow-x-auto whitespace-pre-wrap text-xs'>{error.stack}</pre>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  const errorCode = getErrorCode(error)

  const friendlyContent = getFriendlyErrorContent(errorCode)

  const errorTitle = friendlyContent.title
  const errorDescription = friendlyContent.description
  const actionType = friendlyContent.actions

  let finalDescription = errorDescription

  if (error.name === 'ApiError' && errorCode === 400) {
    finalDescription = error.message
  }

  return (
    <main className='flex min-h-screen flex-col items-center justify-center text-center'>
      <h1 className='mb-4 font-semibold text-9xl leading-none'>{errorCode}</h1>
      <h2 className='mb-3 font-semibold text-2xl'>{errorTitle}</h2>
      <p className='max-w-md text-lg/relaxed'>{finalDescription}</p>
      {actionType !== 'login' && (
        <div className='mt-6 flex items-center justify-center gap-4 md:mt-8'>
          <Button asChild variant='outline'>
            <Link to='/dashboard'>
              <IconArrowLeft /> Back Home
            </Link>
          </Button>
          <Button onClick={() => router.invalidate()}>
            <IconRefresh /> Try Again
          </Button>
        </div>
      )}
    </main>
  )
}
