import { BellIcon, MoonIcon, SearchIcon } from 'lucide-react'

import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

import { Button } from '../ui/button'
import { Input } from '../ui/input'

export function AppHeader() {
  return (
    <header className='bg-sidebar px-4 flex shrink-0 items-center justify-between gap-2 transition-[width,height] ease-linear py-4'>
      <div className='flex items-center gap-2 px-4'>
        <SidebarTrigger className='-ml-1' />
        <Separator
          orientation='vertical'
          className='mr-2 data-[orientation=vertical]:h-4'
        />
        <SearchInput />
      </div>
      <div className='space-x-3'>
        <Notifications />
        <ThemeToggle />
      </div>
    </header>
  )
}

function SearchInput() {
  return (
    <div className='relative'>
      <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
      <Input
        placeholder='Search...'
        className='pl-9 placeholder:text-muted-foreground w-[300px]'
      />
    </div>
  )
}

function Notifications() {
  return (
    <Button size='icon' variant='outline'>
      <BellIcon />
    </Button>
  )
}

function ThemeToggle() {
  return (
    <Button size='icon' variant='outline'>
      <MoonIcon />
    </Button>
  )
}
