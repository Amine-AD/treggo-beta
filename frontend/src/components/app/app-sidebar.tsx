import {
  IconBell,
  IconLayoutDashboard,
  IconPackage,
  IconSettings,
  IconShirt,
  IconTriangleSquareCircle,
  IconUser,
  IconUsers,
} from '@tabler/icons-react'
import * as React from 'react'
import { AppLogo } from '@/components/app/app-logo'
import { NavManagement } from '@/components/app/nav-management'
import { NavOperations } from '@/components/app/nav-operations'
import { NavUser } from '@/components/app/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar'
import { useCan } from '@/hooks/use-can'
import { NavSystem } from './nav-system'

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { can } = useCan()

  const data = {
    operations: [
      {
        title: 'Dashboard',
        url: '/dashboard',
        icon: IconLayoutDashboard,
        hasAccsess: can('view:dashboard'),
      },
      {
        title: 'Orders',
        url: '/orders',
        icon: IconPackage,
        hasAccsess: can(['view:orders', 'view:orders:own']),
      },
      // {
      //   title: 'Inventories',
      //   url: '/inventories',
      //   icon: BoxesIcon,
      // },
      {
        title: 'Products',
        url: '/products',
        icon: IconShirt,
        hasAccsess: can(['view:products', 'view:products:own']),
      },
      // {
      //   title: 'Invoices',
      //   url: '/invoices',
      //   icon: FileTextIcon,
      // },
    ],
    management: [
      // {
      //   title: 'Warehouses',
      //   url: '/warehouses',
      //   icon: WarehouseIcon,
      // },
      {
        title: 'Categories',
        url: '/categories',
        icon: IconTriangleSquareCircle,
        hasAccsess: can(['view:categories', 'view:categories:own']),
      },
      {
        title: 'Customers',
        url: '/customers',
        icon: IconUsers,
        hasAccsess: can(['view:customers', 'view:customers:own']),
      },
      {
        title: 'Staff',
        url: '/staff-list',
        icon: IconUser,
        hasAccsess: can(['view:users', 'view:users:own']),
      },
    ],
    system: [
      {
        title: 'Notifications',
        url: '/notifications',
        icon: IconBell,
        hasAccsess: true,
      },
      // {
      //   title: 'Profile',
      //   url: '/profile',
      //   icon: UserRoundIcon,
      // },
      {
        title: 'Settings',
        url: '/settings',
        icon: IconSettings,
        hasAccsess: true,
      },
    ],
  }

  return (
    <Sidebar collapsible='icon' {...props}>
      <SidebarHeader>
        <AppLogo />
      </SidebarHeader>
      <SidebarContent>
        <NavOperations items={data.operations} />
        <NavManagement items={data.management} />
        <NavSystem items={data.system} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
