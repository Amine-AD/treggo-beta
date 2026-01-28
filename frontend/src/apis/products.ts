import { type TProductInsert, type TProductUpdate } from '@backend/src/db/schemas/product-schemas'
import { type FrontendQuerySchema } from '@backend/src/helper/schema-validation'
import { ApiError, ValidationError } from '@/lib/api-error-utils'
import { clientApi } from '@/lib/client-api'

export const getProducts = async ({ pageSize, page, search }: FrontendQuerySchema) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.products.$get({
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

export const getProductById = async (id: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.products[':id'].$get({
    param: { id },
  })

  if (!res.ok) {
    const errorData = await res.json()
    throw new ApiError(errorData.message, res.status, errorData)
  }

  const data = await res.json()

  return data
}

export const createProduct = async (product: TProductInsert) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.products.$post({
    json: product,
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

export const updateProduct = async ({
  product,
  productId,
}: {
  product: TProductUpdate
  productId: string
}) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.products[':id'].$put({
    json: product,
    param: { id: productId },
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

export const deleteProduct = async (productId: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.products[':id'].$delete({
    param: { id: productId },
  })

  if (!res.ok) {
    const errorData = await res.json()
    throw new ApiError(errorData.message, res.status, errorData)
  }

  return await res.json()
}
