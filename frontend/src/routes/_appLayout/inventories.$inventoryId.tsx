import { createFileRoute } from '@tanstack/react-router'
// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_appLayout/inventories/$inventoryId')({
  component: Inventory,
})

function Inventory() {
  return <div>Hello "/_appLayout/inventories/$inventoryId"!</div>
}
