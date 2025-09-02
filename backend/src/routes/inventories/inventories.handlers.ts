// import { eq } from 'drizzle-orm'
// import * as HttpStatusCodes from '@/constants/http-status-codes'
// import { MESSAGES } from '@/constants/messages-descriptions'
// import db from '@/db'
// import { inventories } from '@/db/schema'
// import { parseUniqueField } from '@/lib/error-parse-unique-field'
// import type { AppRouteHandler, SqliteError } from '@/lib/types'
// import type {
//   CreateRoute,
//   GetOneRoute,
//   ListRoute,
//   RemoveRoute,
//   UpdateRoute,
// } from './inventories.routes'

// export const list: AppRouteHandler<ListRoute> = async (c) => {
//   try {
//     const data = await db.select().from(inventories).all()
//     return c.json(
//       {
//         data,
//       },
//       HttpStatusCodes.OK
//     )
//   } catch (error) {
//     console.error('Unexpected error during fetching inventories:', error)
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
//     const inventory = c.req.valid('json')
//     const [insertedInventory] = await db.insert(inventories).values(inventory).returning()
//     return c.json(insertedInventory, HttpStatusCodes.OK)
//   } catch (error) {
//     console.error('Unexpected error during creating inventory:', error)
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

//     const inventory = await db.query.inventories.findFirst({
//       where: eq(inventories.id, id),
//     })

//     if (!inventory) {
//       return c.json(
//         {
//           message: MESSAGES.INVENTORY.NOT_FOUND,
//           success: false,
//         },
//         HttpStatusCodes.NOT_FOUND
//       )
//     }

//     return c.json(inventory, HttpStatusCodes.OK)
//   } catch (error) {
//     console.error('Unexpected error during fetching inventory:', error)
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
//     const inventory = c.req.valid('json')

//     const inventoryList = await db
//       .update(inventories)
//       .set(inventory)
//       .where(eq(inventories.id, id))
//       .returning()

//     if (inventoryList.length === 0) {
//       return c.json(
//         {
//           message: MESSAGES.INVENTORY.NOT_FOUND,
//           success: false,
//         },
//         HttpStatusCodes.NOT_FOUND
//       )
//     }

//     return c.json(inventoryList[0], HttpStatusCodes.OK)
//   } catch (error) {
//     console.error('Unexpected error during updating inventory:', error)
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

//     const result = await db.delete(inventories).where(eq(inventories.id, id))

//     if (result.rowsAffected === 0) {
//       return c.json(
//         {
//           message: MESSAGES.INVENTORY.NOT_FOUND,
//           success: false,
//         },
//         HttpStatusCodes.NOT_FOUND
//       )
//     }

//     return c.json(
//       {
//         message: MESSAGES.INVENTORY.DELETE_SUCCESS,
//         success: true,
//       },
//       HttpStatusCodes.OK
//     )
//   } catch (error) {
//     console.error('Unexpected error during removing inventory:', error)
//     return c.json(
//       {
//         message: MESSAGES.COMMON.SERVER_ERROR,
//         success: false,
//       },
//       HttpStatusCodes.INTERNAL_SERVER_ERROR
//     )
//   }
// }
