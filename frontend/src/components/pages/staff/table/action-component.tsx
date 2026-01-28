import { type TUser } from '@backend/src/db/schemas/user-schemas'
import { IconDotsVertical, IconEdit, IconFiles, IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useToggle } from '@uidotdev/usehooks'
import { toast } from 'sonner'
import { deleteUser } from '@/apis/users'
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

export const ActionComponent = ({ staff }: { staff: TUser }) => {
  const { can } = useCan()

  const navigate = useNavigate()

  const [on, toggle] = useToggle(false)

  const { mutateAsync, isPending } = useMutation({
    mutationFn: deleteUser,
    onSuccess: async data => {
      await queryClient.invalidateQueries({ queryKey: ['staff-list'] })
      toast.success(data.message || 'Staff deleted successfully')
      toggle(false)
    },
    onError: error => {
      console.error('Error deleting staff:', error)
      toast.error(error.message)
    },
  })

  const handleDelete = async () => {
    if (can(['delete:users', 'delete:users:own'])) {
      await mutateAsync(staff.id.toString())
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
          <Can permission={['update:users', 'update:users:own']}>
            <DropdownMenuItem
              onClick={() =>
                navigate({
                  to: '/staff-list/edit/$staffId',
                  params: { staffId: staff.id.toString() },
                })
              }
            >
              <IconEdit className='text-current' /> Edit
            </DropdownMenuItem>
          </Can>
          <Can permission={['create:users']}>
            <DropdownMenuItem>
              <IconFiles className='text-current' />
              Duplicate
            </DropdownMenuItem>
          </Can>
          <Can permission={['delete:users', 'delete:users:own']}>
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
              This action cannot be undone. This will permanently delete this staff.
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
