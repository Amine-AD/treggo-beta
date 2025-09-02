import { createFileRoute } from '@tanstack/react-router'
// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_appLayout/orders/$orderId')({
  component: Order,
})

function Order() {
  return <div>Hello "/_appLayout/orders/$orderId"!</div>
}
