import { OpenAPIHono } from '@hono/zod-openapi'
import { BAD_REQUEST, UNPROCESSABLE_ENTITY } from '@/constants/http-status-codes'
import { DESCRIPTIONS } from '@/constants/messages-descriptions'
import type { AppBindings } from '@/lib/types'

export function createRouter() {
  return new OpenAPIHono<AppBindings>({
    strict: false,
    defaultHook: (result, c) => {
      if (!result.success) {
        const isParamError = result.error.issues.some((issue) => {
          const pathStart = issue.path[0]
          return (
            issue.code === 'unrecognized_keys' ||
            pathStart === 'param' ||
            pathStart === 'query' ||
            pathStart === 'id' ||
            issue.path.length === 0
          )
        })

        if (isParamError) {
          // Return simple message for param errors (400)
          return c.json(
            {
              success: false,
              message: DESCRIPTIONS.COMMON.BAD_REQUEST,
            },
            BAD_REQUEST
          )
        }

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
