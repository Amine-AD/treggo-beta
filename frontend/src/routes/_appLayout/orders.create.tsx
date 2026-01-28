import { createFileRoute } from '@tanstack/react-router'
import { OrderForm } from '@/components/pages/orders/forms/OrderForm'
import { guardRoute } from '@/lib/guard-route'

export const Route = createFileRoute('/_appLayout/orders/create')({
  component: RouteComponent,
  beforeLoad: guardRoute('create:orders'),
})

function RouteComponent() {
  return (
    <div className='space-y-8'>
      <div>
        <h1 className='font-medium text-2xl'>Create a new order</h1>
        <p className='mt-2 text-muted-foreground'>
          Lorem duis esse sit cillum aliqua incididunt Lorem. Sit aliqua sit voluptate incididunt
          magna.
        </p>
      </div>
      <OrderForm />
    </div>
  )
}
