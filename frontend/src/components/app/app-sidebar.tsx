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
import { NavSystem } from './nav-system'

const data = {
  operations: [
    {
      title: 'Dashboard',
      url: '/dashboard',
      icon: IconLayoutDashboard,
    },
    {
      title: 'Orders',
      url: '/orders',
      icon: IconPackage,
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
    },
    {
      title: 'Customers',
      url: '/customers',
      icon: IconUsers,
    },
    {
      title: 'Staff',
      url: '/staff-list',
      icon: IconUser,
    },
  ],
  system: [
    {
      title: 'Notifications',
      url: '/notifications',
      icon: IconBell,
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
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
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
