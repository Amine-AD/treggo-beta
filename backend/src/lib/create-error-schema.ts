import { z } from '@hono/zod-openapi'
import type { ZodSchema } from '@/lib/types'

const createErrorSchema = (schema: ZodSchema) => {
  const { error } = schema.safeParse(schema._zod.def.type === 'array' ? [] : {})

  return z.object({
    success: z.literal(false).openapi({ example: !error }),
    error: z
      .object({
        // issues: z.array(
        //   z.looseObject({
        //     code: z.string(),
        //     path: z.array(z.union([z.string(), z.number()])),
        //     message: z.string().optional(),
        //   })
        // ),
        issues: z.array(z.any()),
        name: z.string(),
      })
      .openapi({
        example: error
          ? {
              issues: error.issues,
              name: error.name,
            }
          : undefined,
      }),
  })
}

export default createErrorSchema
