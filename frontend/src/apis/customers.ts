import { TCustomerInsert, TCustomerUpdate } from '@backend/src/db/schemas/customer-schemas'
import { type FrontendQuerySchema } from '@backend/src/helper/schema-validation'
import { clientApi } from '@/lib/client-api'

export const getCustomers = async ({ pageSize, page, search }: FrontendQuerySchema) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.customers.$get({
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

export const getCustomerById = async (id: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.customers[':id'].$get({
    param: { id },
  })

  if (!res.ok) {
    throw res
  }

  const data = await res.json()

  return data
}

export const createCustomer = async (customer: TCustomerInsert) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.customers.$post({
    json: customer,
  })

  if (!res.ok) {
    throw res
  }

  const data = await res.json()

  return data
}

export const updateCustomer = async ({
  customer,
  customerId,
}: {
  customer: TCustomerUpdate
  customerId: string
}) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.customers[':id'].$put({
    json: customer,
    param: { id: customerId },
  })

  if (!res.ok) {
    throw res
  }

  const data = await res.json()

  return data
}

export const deleteCustomer = async (customerId: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000))

  const res = await clientApi.customers[':id'].$delete({
    param: { id: customerId },
  })

  if (!res.ok) {
    throw res
  }

  const data = await res.json()

  return data
}
