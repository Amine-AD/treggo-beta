import { MinusIcon, PlusIcon } from 'lucide-react'
import * as React from 'react'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'

interface InputNumberProps extends React.ComponentProps<'input'> {
  min?: number
  max?: number
  step?: number
}
export function InputNumber({
  className,
  defaultValue,
  value,
  onChange,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  ...props
}: InputNumberProps) {
  const [internalValue, setInternalValue] = React.useState<number>(
    Number(value ?? defaultValue ?? 0)
  )

  const currentValue = value !== undefined ? Number(value) : internalValue

  const updateValue = (newValue: number) => {
    const clampedValue = Math.min(Math.max(newValue, min), max)

    if (value === undefined) {
      setInternalValue(clampedValue)
    }

    if (onChange) {
      const event = {
        target: { value: String(clampedValue) },
      } as React.ChangeEvent<HTMLInputElement>
      onChange(event)
    }
  }

  const handleIncrement = () => updateValue(currentValue + step)
  const handleDecrement = () => updateValue(currentValue - step)

  return (
    <InputGroup>
      <InputGroupInput
        onChange={e => updateValue(Number(e.target.value))}
        type='number'
        value={currentValue}
        {...props}
      />
      <InputGroupAddon align='inline-end'>
        <InputGroupButton
          aria-label='Decrement'
          className='flex aspect-square items-center justify-center rounded-sm border border-input bg-background text-muted-foreground text-sm transition-[color,box-shadow] hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50'
          disabled={currentValue <= min || props.disabled}
          onClick={handleDecrement}
          size='icon-xs'
          type='button'
        >
          <MinusIcon className='h-3.5 w-3.5' />
        </InputGroupButton>
        <InputGroupButton
          aria-label='Decrement'
          className='flex aspect-square items-center justify-center rounded-sm border border-input bg-background text-muted-foreground text-sm transition-[color,box-shadow] hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50'
          disabled={currentValue >= max || props.disabled}
          onClick={handleIncrement}
          size='icon-xs'
          type='button'
        >
          <PlusIcon className='h-3.5 w-3.5' />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
