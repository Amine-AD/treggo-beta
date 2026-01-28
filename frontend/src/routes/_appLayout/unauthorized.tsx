import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_appLayout/unauthorized')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_appLayout/unauthorized"!</div>
}
