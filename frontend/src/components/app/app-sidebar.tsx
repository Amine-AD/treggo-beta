import * as React from 'react'
import {
  AudioWaveform,
  BellIcon,
  BoxesIcon,
  BoxIcon,
  Command,
  FileTextIcon,
  GalleryVerticalEnd,
  LayoutDashboardIcon,
  SettingsIcon,
  ShoppingCartIcon,
  TagsIcon,
  UserIcon,
  UserRoundIcon,
  UsersIcon,
  WarehouseIcon,
} from 'lucide-react'

import { NavManagement } from '@/components/app/nav-management'
import { NavOperations } from '@/components/app/nav-operations'
import { NavUser } from '@/components/app/nav-user'
import { TeamSwitcher } from '@/components/app/team-switcher'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar'

import { NavSystem } from './nav-system'

// This is sample data.
const data = {
  user: {
    name: 'shadcn',
    email: 'm@example.com',
    avatar: '/avatars/shadcn.jpg',
  },
  teams: [
    {
      name: 'Acme Inc',
      logo: GalleryVerticalEnd,
      plan: 'Enterprise',
    },
    {
      name: 'Acme Corp.',
      logo: AudioWaveform,
      plan: 'Startup',
    },
    {
      name: 'Evil Corp.',
      logo: Command,
      plan: 'Free',
    },
  ],
  operations: [
    {
      title: 'Dashboard',
      url: '/dashboard',
      icon: LayoutDashboardIcon,
    },
    {
      title: 'Orders',
      url: '/orders',
      icon: ShoppingCartIcon,
    },
    {
      title: 'Inventories',
      url: '/inventories',
      icon: BoxesIcon,
    },
    {
      title: 'Products',
      url: '/products',
      icon: BoxIcon,
    },
    {
      title: 'Invoices',
      url: '/invoices',
      icon: FileTextIcon,
    },
  ],
  management: [
    {
      title: 'Warehouses',
      url: '/warehouses',
      icon: WarehouseIcon,
    },
    {
      title: 'Categories',
      url: '/categories',
      icon: TagsIcon,
    },
    {
      title: 'Customers',
      url: '/customers',
      icon: UsersIcon,
    },
    {
      title: 'Staff',
      url: '/staff',
      icon: UserIcon,
    },
  ],
  system: [
    {
      title: 'Notifications',
      url: '/notifications',
      icon: BellIcon,
    },
    {
      title: 'Profile',
      url: '/profile',
      icon: UserRoundIcon,
    },
    {
      title: 'Settings',
      url: '/settings',
      icon: SettingsIcon,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible='icon' {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavOperations items={data.operations} />
        <NavManagement items={data.management} />
        <NavSystem items={data.system} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
