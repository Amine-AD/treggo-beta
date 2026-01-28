import { type TCustomer } from '@backend/src/db/schemas/customer-schemas'
import { IconDotsVertical, IconEdit, IconFiles, IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useToggle } from '@uidotdev/usehooks'
import { toast } from 'sonner'
import { deleteCustomer } from '@/apis/customers'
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

export const ActionComponent = ({ customer }: { customer: TCustomer }) => {
  const { can } = useCan()

  const navigate = useNavigate()

  const [on, toggle] = useToggle(false)

  const { mutateAsync, isPending } = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: async data => {
      await queryClient.invalidateQueries({ queryKey: ['customers'] })
      toast.success(data.message || 'Customer deleted successfully')
      toggle(false)
    },
    onError: error => {
      console.error('Error deleting customer:', error)
      toast.error(error.message)
    },
  })

  const handleDelete = async () => {
    if (can(['delete:customers', 'delete:customers:own'])) {
      await mutateAsync(customer.id.toString())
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
          <Can permission={['update:customers', 'update:customers:own']}>
            <DropdownMenuItem
              onClick={() =>
                navigate({
                  to: '/customers/edit/$customerId',
                  params: { customerId: customer.id.toString() },
                })
              }
            >
              <IconEdit className='text-current' /> Edit
            </DropdownMenuItem>
          </Can>
          <Can permission={['create:customers']}>
            <DropdownMenuItem>
              <IconFiles className='text-current' />
              Duplicate
            </DropdownMenuItem>
          </Can>
          <Can permission={['delete:customers', 'delete:customers:own']}>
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
              This action cannot be undone. This will permanently delete this customer.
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
