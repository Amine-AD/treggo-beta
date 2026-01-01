import { z } from '@hono/zod-openapi'

const createSuccessMessageObjectSchema = (exampleMessage = 'Success') => {
  return z
    .object({
      message: z.string(),
      success: z.literal(true),
    })
    .openapi({
      example: {
        message: exampleMessage,
        success: true,
      },
    })
}

export default createSuccessMessageObjectSchema
