import { type TCategory } from '@backend/src/db/schemas/category-schemas'
import { IconDotsVertical, IconEdit, IconFiles, IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useToggle } from '@uidotdev/usehooks'
import { toast } from 'sonner'
import { deleteCategory } from '@/apis/categories'
import { Can } from '@/components/can'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'
import { useCan } from '@/hooks/use-can'
import { queryClient } from '@/main'

export const ActionComponent = ({ category }: { category: TCategory }) => {
  const { can } = useCan()

  const navigate = useNavigate()

  const [on, toggle] = useToggle(false)

  const { mutateAsync, isPending } = useMutation({
    mutationFn: deleteCategory,
    onSuccess: async data => {
      await queryClient.invalidateQueries({ queryKey: ['categories'] })
      toast.success(data.message || 'Category deleted successfully')
      toggle(false)
    },
    onError: error => {
      console.error('Error deleting category:', error)
      toast.error(error.message)
    },
  })

  const handleDelete = async () => {
    if (can(['delete:categories', 'delete:categories:own'])) {
      await mutateAsync(category.id.toString())
    }
  }

  return (
    <>
      <DropdownMenu modal={false}>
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
          <Can permission={['update:categories', 'update:categories:own']}>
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
          </Can>
          <Can permission={['create:categories']}>
            <DropdownMenuItem>
              <IconFiles className='text-current' />
              Duplicate
            </DropdownMenuItem>
          </Can>
          <Can permission={['delete:categories', 'delete:categories:own']}>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => toggle(true)} variant='destructive'>
              <IconTrash />
              Delete
            </DropdownMenuItem>
          </Can>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={on}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this category.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => toggle(false)}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={isPending} onClick={handleDelete} variant='destructive'>
              {isPending && <Spinner />}
              {isPending ? 'Deleting' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
