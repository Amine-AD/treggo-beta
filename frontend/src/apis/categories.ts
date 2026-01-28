import {
  type TCategoryInsert,
  type TCategoryUpdate,
} from '@backend/src/db/schemas/category-schemas'
import { type FrontendQuerySchema } from '@backend/src/helper/schema-validation'
import { useQuery } from '@tanstack/react-query'
import { ApiError, ValidationError } from '@/lib/api-error-utils'
import { clientApi } from '@/lib/client-api'

export const getCategories = async ({ pageSize, page, search }: FrontendQuerySchema) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.categories.$get({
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

export const getCategoryById = async (id: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.categories[':id'].$get({
    param: { id },
  })

  if (!res.ok) {
    const errorData = await res.json()
    throw new ApiError(errorData.message, res.status, errorData)
  }

  const data = await res.json()

  return data
}

export const createCategory = async (category: TCategoryInsert) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.categories.$post({
    json: category,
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

export const updateCategory = async ({
  category,
  categoryId,
}: {
  category: TCategoryUpdate
  categoryId: string
}) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.categories[':id'].$put({
    json: category,
    param: { id: categoryId },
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

export const deleteCategory = async (categoryId: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.categories[':id'].$delete({
    param: { id: categoryId },
  })

  if (!res.ok) {
    const errorData = await res.json()
    throw new ApiError(errorData.message, res.status, errorData)
  }

  const data = await res.json()

  return data
}

export const useCategoryPicker = () => {
  return useQuery({
    queryKey: ['categories', 'picker'],
    // We pass pageSize: -1 to tell the backend "give me everything"
    queryFn: () => getCategories({ page: 1, pageSize: -1 }),
    staleTime: 60 * 60 * 1000, // Cache for 1 hour (categories don't change often)
    select: res => res.data, // Only return the array of items
  })
}
