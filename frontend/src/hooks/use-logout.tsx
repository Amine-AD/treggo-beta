import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { logoutUser } from '@/apis/auth'

export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const currentPath = window.location.pathname + window.location.search

  return useMutation({
    mutationFn: logoutUser,
    onSuccess: async data => {
      queryClient.clear()

      toast.info(data.message)

      await navigate({
        to: '/login',
        search: { redirect: currentPath },
      })
    },
    onError: error => {
      console.error('Logout failed:', error)
      toast.error('Logout failed. Please try again.')
    },
  })
}
