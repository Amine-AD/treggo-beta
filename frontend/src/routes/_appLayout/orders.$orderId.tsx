import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_appLayout/orders/$orderId')({
  component: Order,
})

function Order() {
  return <div>Hello "/_appLayout/orders/$orderId"!</div>
}
