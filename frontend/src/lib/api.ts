import { hc } from 'hono/client'
import type { ApiRoutes } from '../../../backend/src/app'

const client = hc<ApiRoutes>('/', {
  fetch: (input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, {
      ...init,
      credentials: 'include',
    }),
})

export const loginFn = async (credentials: { identifier: string; password: string }) => {
  try {
    const res = await client.api.auth.login.$post({
      json: credentials,
    })

    if (!res.ok) {
      const data = await res.json()
      return data
    }

    const data = await res.json()
    return data
  } catch (error) {
    console.info(error)
    return error
  }
}
