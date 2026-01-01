import type z from 'zod'
import type { selectCategorySchema } from '@/db/schemas/category-schemas'
import type { selectUserSchema } from '@/db/schemas/user-schemas'
import type { paginationSchema } from '@/helper/schema-validation'

export type UserType = z.infer<typeof selectUserSchema>

export type TCategory = z.infer<typeof selectCategorySchema>

export type TPagination = z.infer<typeof paginationSchema>
