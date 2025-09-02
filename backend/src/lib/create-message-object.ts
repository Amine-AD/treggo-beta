import { z } from '@hono/zod-openapi'

const createMessageObjectSchema = (exampleMessage = 'Hello World', exampleSuccess = true) => {
  return z
    .object({
      message: z.string(),
      success: z.boolean(),
    })
    .openapi({
      example: {
        message: exampleMessage,
        success: exampleSuccess,
      },
    })
}

export default createMessageObjectSchema
