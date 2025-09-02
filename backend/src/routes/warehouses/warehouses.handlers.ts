// import { eq } from 'drizzle-orm'
// import * as HttpStatusCodes from '@/constants/http-status-codes'
// import { MESSAGES } from '@/constants/messages-descriptions'
// import db from '@/db'
// import { warehouses } from '@/db/schema'
// import { parseUniqueField } from '@/lib/error-parse-unique-field'
// import type { AppRouteHandler, SqliteError } from '@/lib/types'
// import type {
//   CreateRoute,
//   GetOneRoute,
//   ListRoute,
//   RemoveRoute,
//   UpdateRoute,
// } from './warehouses.routes'

// export const list: AppRouteHandler<ListRoute> = async (c) => {
//   try {
//     const data = await db.select().from(warehouses).all()
//     return c.json(
//       {
//         data,
//       },
//       HttpStatusCodes.OK
//     )
//   } catch (error) {
//     console.error('Unexpected error during fetching warehouses:', error)
//     return c.json(
//       {
//         message: MESSAGES.COMMON.SERVER_ERROR,
//         success: false,
//       },
//       HttpStatusCodes.INTERNAL_SERVER_ERROR
//     )
//   }
// }

// export const create: AppRouteHandler<CreateRoute> = async (c) => {
//   try {
//     const warehouse = c.req.valid('json')

//     const [insertedWarehouse] = await db.insert(warehouses).values(warehouse).returning()

//     return c.json(insertedWarehouse, HttpStatusCodes.OK)
//   } catch (error) {
//     console.error('Unexpected error during creating warehouse:', error)

//     const sqliteError = error as SqliteError

//     if (
//       sqliteError?.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
//       sqliteError?.cause?.code === 'SQLITE_CONSTRAINT_UNIQUE'
//     ) {
//       const field = parseUniqueField(sqliteError)
//       return c.json(
//         {
//           message: `${field ?? 'field'} already exists`,
//           success: false,
//         },
//         HttpStatusCodes.CONFLICT
//       )
//     }

//     return c.json(
//       {
//         message: MESSAGES.COMMON.SERVER_ERROR,
//         success: false,
//       },
//       HttpStatusCodes.INTERNAL_SERVER_ERROR
//     )
//   }
// }

// export const getOne: AppRouteHandler<GetOneRoute> = async (c) => {
//   try {
//     const { id } = c.req.valid('param')

//     const warehouse = await db.query.warehouses.findFirst({
//       where: eq(warehouses.id, id),
//     })

//     if (!warehouse) {
//       return c.json(
//         {
//           message: MESSAGES.WAREHOUSE.NOT_FOUND,
//           success: false,
//         },
//         HttpStatusCodes.NOT_FOUND
//       )
//     }

//     return c.json(warehouse, HttpStatusCodes.OK)
//   } catch (error) {
//     console.error('Unexpected error during fetching warehouse:', error)
//     return c.json(
//       {
//         message: MESSAGES.COMMON.SERVER_ERROR,
//         success: false,
//       },
//       HttpStatusCodes.INTERNAL_SERVER_ERROR
//     )
//   }
// }

// export const update: AppRouteHandler<UpdateRoute> = async (c) => {
//   try {
//     const { id } = c.req.valid('param')
//     const warehouse = c.req.valid('json')

//     const warehouseList = await db
//       .update(warehouses)
//       .set(warehouse)
//       .where(eq(warehouses.id, id))
//       .returning()

//     if (warehouseList.length === 0) {
//       return c.json(
//         {
//           message: MESSAGES.WAREHOUSE.NOT_FOUND,
//           success: false,
//         },
//         HttpStatusCodes.NOT_FOUND
//       )
//     }

//     return c.json(warehouseList[0], HttpStatusCodes.OK)
//   } catch (error) {
//     const sqliteError = error as SqliteError

//     if (
//       sqliteError?.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
//       sqliteError?.cause?.code === 'SQLITE_CONSTRAINT_UNIQUE'
//     ) {
//       const field = parseUniqueField(sqliteError)
//       return c.json(
//         {
//           message: `${field ?? 'field'} already exists`,
//           success: false,
//         },
//         HttpStatusCodes.CONFLICT
//       )
//     }

//     return c.json(
//       {
//         message: MESSAGES.COMMON.SERVER_ERROR,
//         success: false,
//       },
//       HttpStatusCodes.INTERNAL_SERVER_ERROR
//     )
//   }
// }

// export const remove: AppRouteHandler<RemoveRoute> = async (c) => {
//   try {
//     const { id } = c.req.valid('param')

//     const result = await db.delete(warehouses).where(eq(warehouses.id, id))

//     if (result.rowsAffected === 0) {
//       return c.json(
//         {
//           message: MESSAGES.WAREHOUSE.NOT_FOUND,
//           success: false,
//         },
//         HttpStatusCodes.NOT_FOUND
//       )
//     }

//     return c.json(
//       {
//         message: MESSAGES.WAREHOUSE.DELETE_SUCCESS,
//         success: true,
//       },
//       HttpStatusCodes.OK
//     )
//   } catch (error) {
//     console.error('Unexpected error during removing warehouse:', error)
//     return c.json(
//       {
//         message: MESSAGES.COMMON.SERVER_ERROR,
//         success: false,
//       },
//       HttpStatusCodes.INTERNAL_SERVER_ERROR
//     )
//   }
// }
