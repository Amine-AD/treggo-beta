import { Link as LinkIcon, Unlink } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { useToolbar } from '@/components/toolbars/toolbar-provider'
import { Button, type ButtonProps } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const protocolRegex = /^https?:\/\//i

const LinkToolbar = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, ...props }, ref) => {
    const { editor } = useToolbar()
    const [url, setUrl] = useState('')
    const [isOpen, setIsOpen] = useState(false)
    const [, setUpdateTick] = useState(0) // Force re-render on selection

    useEffect(() => {
      if (!editor) return

      const handler = () => {
        if (!isOpen) {
          setUpdateTick(tick => tick + 1)
        }
      }

      editor.on('selectionUpdate', handler)
      editor.on('transaction', handler)

      return () => {
        editor.off('selectionUpdate', handler)
        editor.off('transaction', handler)
      }
    }, [editor, isOpen])

    if (!editor) return null

    const isLinkActive = editor.isActive('link')

    const handleSetLink = () => {
      if (url === '') {
        editor.chain().focus().extendMarkRange('link').unsetLink().run()
      } else {
        let validatedUrl = url
        if (!(protocolRegex.test(url) || url.startsWith('mailto:'))) {
          validatedUrl = `https://${url}`
        }
        editor.chain().focus().extendMarkRange('link').setLink({ href: validatedUrl }).run()
      }
      setIsOpen(false)
    }

    const onOpenChange = (open: boolean) => {
      setIsOpen(open)
      if (open) {
        // Pre-fill the current link URL
        const existingUrl = editor.getAttributes('link').href || ''
        setUrl(existingUrl)
      }
    }

    return (
      <TooltipProvider>
        <Tooltip delayDuration={0} disableHoverableContent>
          {/* 🟢 Step 1: Wrap the Popover inside the Tooltip Trigger */}
          <Popover onOpenChange={onOpenChange} open={isOpen}>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  className={cn(
                    'h-8 w-8',
                    isLinkActive && 'bg-accent text-accent-foreground',
                    className
                  )}
                  ref={ref}
                  size='icon'
                  type='button'
                  variant='ghost' // 🟢 Step 2: Ensure it's not trying to submit a form
                  {...props}
                >
                  <LinkIcon className='h-4 w-4' />
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>

            {/* 🟢 Step 3: Prevent the Tooltip from showing while the Popover is open */}
            {!isOpen && (
              <TooltipContent side='top'>
                <span>{isLinkActive ? 'Edit Link' : 'Add Link'}</span>
              </TooltipContent>
            )}

            <PopoverContent align='start' className='w-72 p-2' side='bottom'>
              <div className='flex gap-2'>
                <Input
                  autoFocus
                  className='h-8 text-xs'
                  onChange={e => setUrl(e.target.value)}
                  onKeyDown={e => {
                    e.stopPropagation()
                    if (e.key === 'Enter') {
                      handleSetLink()
                    }
                  }}
                  placeholder='https://example.com'
                  value={url}
                />
                <Button className='h-8 px-2' onClick={handleSetLink} size='sm'>
                  Apply
                </Button>
                {isLinkActive && (
                  <Button
                    className='h-8 px-2'
                    onClick={() => {
                      editor.chain().focus().unsetLink().run()
                      setIsOpen(false)
                    }}
                    size='sm'
                    variant='destructive'
                  >
                    <Unlink className='h-3 w-3' />
                  </Button>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </Tooltip>
      </TooltipProvider>
    )
  }
)

LinkToolbar.displayName = 'LinkToolbar'

export { LinkToolbar }
