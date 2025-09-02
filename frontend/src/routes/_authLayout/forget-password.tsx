import { createFileRoute } from '@tanstack/react-router'
// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_authLayout/forget-password')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authLayout/forget-password"!</div>
}
