import { createFileRoute } from '@tanstack/react-router'
import { guardRoute } from '@/lib/guard-route'

export const Route = createFileRoute('/_appLayout/orders/edit/$orderId')({
  component: RouteComponent,
  beforeLoad: guardRoute(['update:orders', 'update:orders:own']),
})

function RouteComponent() {
  return <div>Hello "/_appLayout/orders/edit/$orderId"!</div>
}
