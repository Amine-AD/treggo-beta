/** biome-ignore-all lint/a11y/noStaticElementInteractions: <explanation> */
/** biome-ignore-all lint/nursery/noNoninteractiveElementInteractions: <explanation> */

import { type Editor, EditorContent, EditorEvents, type Extension, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { type KeyboardEvent, useEffect, useRef } from 'react'
import { BlockquoteToolbar } from '@/components/toolbars/blockquote'
import { BoldToolbar } from '@/components/toolbars/bold'
import { BulletListToolbar } from '@/components/toolbars/bullet-list'
import { HardBreakToolbar } from '@/components/toolbars/hard-break'
import { HorizontalRuleToolbar } from '@/components/toolbars/horizontal-rule'
import { ItalicToolbar } from '@/components/toolbars/italic'
import { LinkToolbar } from '@/components/toolbars/link'
import { OrderedListToolbar } from '@/components/toolbars/ordered-list'
import { RedoToolbar } from '@/components/toolbars/redo'
import { StrikeThroughToolbar } from '@/components/toolbars/strikethrough'
import { ToolbarProvider } from '@/components/toolbars/toolbar-provider'
import { UndoToolbar } from '@/components/toolbars/undo'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

const extensions = [
  StarterKit.configure({
    orderedList: {
      HTMLAttributes: {
        class: 'list-decimal',
      },
    },
    bulletList: {
      HTMLAttributes: {
        class: 'list-disc',
      },
    },
    code: {
      HTMLAttributes: {
        class: 'bg-accent rounded-md p-1',
      },
    },
    horizontalRule: {
      HTMLAttributes: {
        class: 'my-2 border border-input',
      },
    },
    codeBlock: {
      HTMLAttributes: {
        class: 'bg-primary text-primary-foreground p-2 text-sm rounded-md p-1',
      },
    },
    heading: {
      levels: [1, 2, 3, 4],
      HTMLAttributes: {
        class: 'tiptap-heading',
      },
    },
  }),
]

interface RichTextProps {
  value?: string
  onBlur?: (props: EditorEvents['blur']) => void
  onChange?: (event: { editor: Editor }) => void
  className?: string
  id?: string
  name?: string
  'aria-invalid'?: boolean
}

export const RichText = ({
  value = '',
  onBlur,
  onChange,
  className,
  id,
  name,
  'aria-invalid': ariaInvalid,
  ...props
}: RichTextProps) => {
  const editor = useEditor({
    extensions: extensions as Extension[],
    content: value,
    immediatelyRender: false,
    onBlur,
    onUpdate: onChange,
  })

  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!(id && containerRef.current)) return

    const handleFocus = () => {
      editor?.chain().focus().run()
    }

    const container = containerRef.current

    container.addEventListener('focus', handleFocus)

    return () => {
      container.removeEventListener('focus', handleFocus)
    }
  }, [id, editor])

  if (!editor) {
    return null
  }

  const handleClick = () => {
    editor?.chain().focus().run()
  }

  //   const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
  //     if (e.key === 'Enter' && e.target === e.currentTarget) {
  //       editor?.chain().focus().run()
  //     }
  //   }

  return (
    <div
      aria-invalid={ariaInvalid}
      className={cn(
        'relative w-full overflow-hidden rounded-lg border border-input bg-transparent shadow-xs selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30',
        'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
        'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
        className
      )}
      id={id}
      ref={containerRef}
      {...props}
      onClick={handleClick}
      //   onKeyDown={handleKeyDown}
    >
      {name && <input id={id} name={name} type='hidden' value={value} />}
      <div className='sticky top-0 left-0 z-20 flex w-full items-center justify-between border-b border-b-input bg-sidebar px-2 py-2'>
        <ToolbarProvider editor={editor}>
          <div className='flex items-center gap-2'>
            <UndoToolbar />
            <RedoToolbar />
            <Separator className='!h-7 bg-input' orientation='vertical' />
            <BoldToolbar />
            <ItalicToolbar />
            <StrikeThroughToolbar />
            <LinkToolbar />
            <BulletListToolbar />
            <OrderedListToolbar />
            <HorizontalRuleToolbar />
            <BlockquoteToolbar />
            <HardBreakToolbar />
          </div>
        </ToolbarProvider>
      </div>
      <div className='min-h-[18rem] cursor-text'>
        <EditorContent className='outline-none' editor={editor} />
      </div>
    </div>
  )
}
