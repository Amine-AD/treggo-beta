import { createFileRoute } from '@tanstack/react-router'
import { guardRoute } from '@/lib/guard-route'

export const Route = createFileRoute('/_appLayout/orders/$orderId')({
  component: Order,
  beforeLoad: guardRoute(['view:orders', 'view:orders:own']),
})

function Order() {
  return <div>Hello "/_appLayout/orders/$orderId"!</div>
}
