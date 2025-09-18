import { createFileRoute, Outlet } from '@tanstack/react-router'
import { AppHeader } from '@/components/app/app-header'
import { AppSidebar } from '@/components/app/app-sidebar'
import { SidebarInset, SidebarProvider, SidebarSeparator } from '@/components/ui/sidebar'

export const Route = createFileRoute('/_appLayout')({
  component: AppLayout,
})

function AppLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <SidebarSeparator className='mx-0' />
        <div className='mt-6 px-4'>
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
