import { type TCategory } from '@backend/src/db/schemas/category-schemas'
import { IconDotsVertical, IconEdit, IconFiles, IconTrash } from '@tabler/icons-react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export const ActionComponent = ({ category }: { category: TCategory }) => {
  const navigate = useNavigate()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className='flex size-8 text-muted-foreground data-[state=open]:bg-muted'
          size='icon'
          variant='ghost'
        >
          <IconDotsVertical />
          <span className='sr-only'>Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-32'>
        <DropdownMenuItem
          onClick={() =>
            navigate({
              to: '/categories/edit/$categoryId',
              params: { categoryId: category.id.toString() },
            })
          }
        >
          <IconEdit className='text-current' /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem>
          <IconFiles className='text-current' />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant='destructive'>
          <IconTrash />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
