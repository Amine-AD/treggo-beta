import { TOrderWithItemsInsert, TOrderWithItemsUpdate } from '@backend/src/db/schemas/order-schemas'
import { type FrontendQuerySchema } from '@backend/src/helper/schema-validation'
import { clientApi } from '@/lib/client-api'

export const getOrders = async ({ pageSize, page, search }: FrontendQuerySchema) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.orders.$get({
    query: {
      pageSize,
      page,
      search,
    },
  })

  if (!res.ok) {
    throw res
  }

  const data = await res.json()

  return data
}

export const getOrderById = async (id: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.orders[':id'].$get({
    param: { id },
  })

  if (!res.ok) {
    throw res
  }

  const data = await res.json()

  return data
}

export const createOrder = async (order: TOrderWithItemsInsert) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.orders.$post({
    json: order,
  })

  if (!res.ok) {
    throw res
  }

  const data = await res.json()

  return data
}

export const updateOrder = async ({
  order,
  orderId,
}: {
  order: TOrderWithItemsUpdate
  orderId: string
}) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.orders[':id'].$put({
    json: order,
    param: { id: orderId },
  })

  if (!res.ok) {
    throw res
  }

  const data = await res.json()

  return data
}

export const deleteOrder = async (orderId: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.orders[':id'].$delete({
    param: { id: orderId },
  })

  if (!res.ok) {
    throw res
  }

  const data = await res.json()

  return data
}
