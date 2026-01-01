import { useQuery } from '@tanstack/react-query'
import { userQueryOptions } from '@/apis/auth'

export function useAuth() {
  const { data: user, isLoading, isError } = useQuery(userQueryOptions())

  return {
    user: user ?? null,
    isLoading,
    isAuthenticated: !!user,
    isError,
  }
}
