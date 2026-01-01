import { Icon, IconProps } from '@tabler/icons-react'
import { ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

type EmptyStateProps = {
  title: string
  description: string
  icon: ForwardRefExoticComponent<IconProps & RefAttributes<Icon>>
  children?: ReactNode
  className?: string
}

export const EmptyState = ({ title, description, icon, children, className }: EmptyStateProps) => {
  const IconComp = icon
  return (
    <Empty className={className}>
      <EmptyHeader>
        {IconComp && (
          <EmptyMedia variant='icon'>
            <IconComp />
          </EmptyMedia>
        )}
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  )
}
