import { OpenAPIHono } from '@hono/zod-openapi'
import { UNPROCESSABLE_ENTITY } from '../constants/http-status-codes'
import type { AppBindings } from './types'

export function createRouter() {
  return new OpenAPIHono<AppBindings>({
    strict: false,
    defaultHook: (result, c) => {
      console.error('result', result)
      if (!result.success) {
        return c.json(
          {
            success: result.success,
            error: {
              issues: result.error.issues,
              name: result.error.name,
            },
          },
          UNPROCESSABLE_ENTITY
        )
      }
    },
  })
}
