'use client'

import { Package2Icon } from 'lucide-react'
import { useSidebar } from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

export const AppLogo = () => {
  const { state } = useSidebar()

  return (
    <div className='flex items-center space-x-2 px-2'>
      <div className='inset-shadow-2xs inset-shadow-white/25 flex aspect-square size-8 items-center justify-center rounded-lg border border-zinc-950/25 bg-linear-to-b from-primary/85 to-primary text-primary-foreground shadow-md shadow-zinc-950/20 dark:border-0 dark:border-zinc-950/50 dark:bg-linear-to-t dark:from-primary/75'>
        <Package2Icon className='size-4' />
      </div>
      <p
        className={cn(
          'font-semibold text-lg transition-all',
          state === 'collapsed' ? 'scale-0' : '',
          'origin-left'
        )}
      >
        Treggo
      </p>
    </div>
  )
}
