import { TablerIcon } from '@tabler/icons-react'
import { Link } from '@tanstack/react-router'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

export function NavManagement({
  items,
}: {
  items: {
    title: string
    url: string
    icon: TablerIcon
    hasAccsess: boolean
  }[]
}) {
  const links = items.filter(item => item.hasAccsess)

  if (!links.length) {
    return null
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel className='uppercase'>management</SidebarGroupLabel>
      <SidebarMenu>
        {links.map(item => (
          <SidebarMenuItem key={item.title}>
            <Link to={item.url}>
              {({ isActive }) => (
                <SidebarMenuButton isActive={isActive} tooltip={item.title}>
                  <item.icon className='!size-5' />
                  <span>{item.title}</span>
                </SidebarMenuButton>
              )}
            </Link>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
