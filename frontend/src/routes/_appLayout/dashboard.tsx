import { createFileRoute, Link } from '@tanstack/react-router'
import { guardRoute } from '@/lib/guard-route'

export const Route = createFileRoute('/_appLayout/dashboard')({
  component: Dashboard,
  beforeLoad: guardRoute('view:dashboard'),
})

function Dashboard() {
  return (
    <div className='flex flex-1 flex-col gap-4 p-4 pt-0'>
      <Link to='/categories'>Go to categories</Link>
      <div className='grid auto-rows-min gap-4 md:grid-cols-3'>
        <div className='aspect-video rounded-xl bg-muted' />
        <div className='aspect-video rounded-xl bg-muted' />
        <div className='aspect-video rounded-xl bg-muted' />
      </div>
      <div className='min-h-[100vh] flex-1 rounded-xl bg-muted md:min-h-min' />
    </div>
  )
}
