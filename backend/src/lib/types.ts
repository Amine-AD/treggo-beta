import type { OpenAPIHono, RouteConfig, RouteHandler } from '@hono/zod-openapi'
// import type { Schema } from 'hono'
import type { JwtVariables } from 'hono/jwt'
import type { PinoLogger } from 'hono-pino'
import type {
  ZodArray,
  ZodBoolean,
  ZodNumber,
  ZodObject,
  ZodOptional,
  ZodString,
  ZodType,
  ZodUnion,
  z,
} from 'zod'
import type { selectUserSchema } from '@/db/schemas/user-schemas'
// import type env from '@/env'
import type { EnvType } from '@/env'

type User = z.infer<typeof selectUserSchema>

type Variables = JwtVariables & {
  user: User
  logger: PinoLogger
}

export interface AppBindings {
  Variables: Variables
  Bindings: EnvType
}

// Simplified type for better inference
export type AppOpenAPI = OpenAPIHono<AppBindings>

// export type AppOpenAPI<S extends Schema = Schema> = OpenAPIHono<AppBindings, S, BasePath>

// export type AppOpenAPI<S extends Schema = Schema> = OpenAPIHono<
//   AppBindings,
//   S,
//   typeof env.BASE_PATH
// >
// export type AppOpenAPI = OpenAPIHono<AppBindings, {}, typeof BASE_PATH>

export type AppRouteHandler<R extends RouteConfig> = RouteHandler<R, AppBindings>

type AnyZodUnion = ZodUnion<[ZodType, ZodType]>

export type ZodSchema =
  | AnyZodUnion
  | ZodObject
  | ZodOptional
  | ZodArray<ZodObject>
  | ZodString
  | ZodNumber
  | ZodBoolean

export type SqliteError = Error & {
  code?: string
  message?: string
  cause?: {
    code?: string
    message?: string
  }
}
