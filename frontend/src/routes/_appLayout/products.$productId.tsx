import { createFileRoute } from '@tanstack/react-router'
// @ts-expect-error – TanStack Router file route typing issue
export const Route = createFileRoute('/_appLayout/products/$productId')({
  component: Product,
})

function Product() {
  return <div>Hello "/_appLayout/products/$productId"!</div>
}
