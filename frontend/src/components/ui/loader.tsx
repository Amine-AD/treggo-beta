const Loader = () => {
  return (
    <div className='flex h-8 items-end space-x-0.5'>
      <span
        className='h-8 w-1.5 animate-pulse rounded-full bg-primary'
        style={{
          animationDelay: '-0.6s',
        }}
      />
      <span
        className='h-6 w-1.5 animate-pulse rounded-full bg-primary'
        style={{
          animationDelay: '-0.5s',
        }}
      />
      <span
        className='h-4 w-1.5 animate-pulse rounded-full bg-primary'
        style={{
          animationDelay: '-0.4s',
        }}
      />
      <span
        className='h-2 w-1.5 animate-pulse rounded-full bg-primary'
        style={{
          animationDelay: '-0.3s',
        }}
      />
      <span
        className='h-4 w-1.5 animate-pulse rounded-full bg-primary'
        style={{
          animationDelay: '-0.2s',
        }}
      />
      <span
        className='h-6 w-1.5 animate-pulse rounded-full bg-primary'
        style={{
          animationDelay: '-0.1s',
        }}
      />
      <span className='h-8 w-1.5 animate-pulse rounded-full bg-primary' />
    </div>
  )
}

export { Loader }
