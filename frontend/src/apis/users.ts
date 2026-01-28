import { TUserInsert, TUserUpdate } from '@backend/src/db/schemas/user-schemas'
import { type FrontendQuerySchema } from '@backend/src/helper/schema-validation'
import { ApiError, ValidationError } from '@/lib/api-error-utils'
import { clientApi } from '@/lib/client-api'

export const getUsers = async ({ pageSize, page, search }: FrontendQuerySchema) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.users.$get({
    query: {
      pageSize,
      page,
      search,
    },
  })

  if (!res.ok) {
    const errorData = await res.json()
    throw new ApiError(errorData.message, res.status, errorData)
  }

  const data = await res.json()

  return data
}

export const getUserById = async (id: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.users[':id'].$get({
    param: { id },
  })

  if (!res.ok) {
    const errorData = await res.json()
    throw new ApiError(errorData.message, res.status, errorData)
  }

  const data = await res.json()

  return data
}

export const createUser = async (user: TUserInsert) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.users.$post({
    json: user,
  })

  if (!res.ok) {
    const errorData = await res.json()
    if ('error' in errorData && errorData.error.issues) {
      throw new ValidationError('Validation failed', errorData.error)
    }
    if ('message' in errorData) {
      throw new ApiError(errorData.message, res.status, errorData)
    }
  }

  const data = await res.json()

  return data
}

export const updateUser = async ({ user, userId }: { user: TUserUpdate; userId: string }) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.users[':id'].$put({
    json: user,
    param: { id: userId },
  })

  if (!res.ok) {
    const errorData = await res.json()
    if ('error' in errorData && errorData.error.issues) {
      throw new ValidationError('Validation failed', errorData.error)
    }
    if ('message' in errorData) {
      throw new ApiError(errorData.message, res.status, errorData)
    }
  }

  const data = await res.json()

  return data
}

export const deleteUser = async (userId: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.users[':id'].$delete({
    param: { id: userId },
  })

  if (!res.ok) {
    const errorData = await res.json()
    throw new ApiError(errorData.message, res.status, errorData)
  }

  const data = await res.json()

  return data
}
