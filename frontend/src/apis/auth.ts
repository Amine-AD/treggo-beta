import { queryOptions } from '@tanstack/react-query'
import { ApiError } from '@/lib/api-error-utils'
import { clientApi, publicClientApi } from '@/lib/client-api'

export const loginQuery = async (credentials: { identifier: string; password: string }) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.auth.login.$post({
    json: credentials,
  })

  if (!res.ok) {
    throw res
  }

  const data = await res.json()

  return data
}

export const getUserQuery = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 3000))
    const res = await clientApi.auth.me.$get()

    if (!res.ok) {
      throw res
    }

    const data = await res.json()

    if ('user' in data && data.user) {
      return data.user
    }

    return null
  } catch (error) {
    console.warn('getUserQuery failed:', error)
    return null
  }
}

export const refreshToken = async () => {
  try {
    const res = await publicClientApi.auth['refresh-token'].$post()

    if (res.status !== 200) {
      const error = await res.json()
      throw new ApiError(error.message, res.status)
    }
    return true
  } catch (error) {
    console.error('Token refresh failed:', error)
    return error
  }
}

export const logoutUser = async () => {
  await new Promise(resolve => setTimeout(resolve, 3000))
  const res = await clientApi.auth.logout.$post()

  if (!res.ok) {
    throw res
  }

  const data = await res.json()
  return data
}

export const userQueryOptions = () =>
  queryOptions({
    queryKey: ['user'],
    queryFn: getUserQuery,
    staleTime: Number.POSITIVE_INFINITY,
  })
