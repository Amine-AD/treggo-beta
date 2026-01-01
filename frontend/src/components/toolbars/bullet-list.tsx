import { List } from 'lucide-react'
import React from 'react'
import { useToolbar } from '@/components/toolbars/toolbar-provider'
import { Button, type ButtonProps } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const BulletListToolbar = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, onClick, children, ...props }, ref) => {
    const { editor } = useToolbar()

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            className={cn('h-8 w-8', editor?.isActive('bulletList') && 'bg-accent', className)}
            disabled={!editor?.can().chain().focus().toggleBulletList().run()}
            onClick={e => {
              editor?.chain().focus().toggleBulletList().run()
              onClick?.(e)
            }}
            ref={ref}
            size='icon'
            type='button'
            variant='ghost'
            {...props}
          >
            {children || <List className='h-4 w-4' />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <span>Bullet list</span>
        </TooltipContent>
      </Tooltip>
    )
  }
)

BulletListToolbar.displayName = 'BulletListToolbar'

export { BulletListToolbar }
