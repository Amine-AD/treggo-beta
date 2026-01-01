import { z } from '@hono/zod-openapi'

const createErrorMessageObjectSchema = (exampleMessage = 'Unexpected error') => {
  return z
    .object({
      message: z.string(),
      success: z.literal(false),
    })
    .openapi({
      example: {
        message: exampleMessage,
        success: false,
      },
    })
}

export default createErrorMessageObjectSchema
