import {
  insertProductSchemaTyped,
  PRODUCT_STATUS_LIST,
  type TProduct,
  type TProductInsert,
  type TProductUpdate,
  updateProductSchemaTyped,
} from '@backend/src/db/schemas/product-schemas'
import { useForm } from '@tanstack/react-form'
import { QueryClient, useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { Check, LoaderCircleIcon } from 'lucide-react'
import { useCallback, useEffect } from 'react'
import { toast } from 'sonner'
import { useCategoryPicker } from '@/apis/categories'
import { createOrder } from '@/apis/orders'
import { createProduct, updateProduct } from '@/apis/products'
import { CustomerStep } from '@/components/pages/orders/forms/CustomerStep'
import { DetailsStep } from '@/components/pages/orders/forms/DetailsStep'
import { ProductsStep } from '@/components/pages/orders/forms/ProductsStep'
import { PublishStep } from '@/components/pages/orders/forms/PublishStep'
import { RichText } from '@/components/rich-text'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputNumber } from '@/components/ui/input-number'
import { MaskInput, MaskPattern } from '@/components/ui/mask-input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper'
import { UploadImage } from '@/components/upload-image'
import { ValidationError } from '@/lib/api-error-utils'
import { scrollToAndFocusFirstInvalidField } from '@/lib/form-utils/dom-focus-util'
import { groupZodErrors } from '@/lib/form-utils/zod-error-grouper'

export const OrderForm = () => {
  const form = useForm({
    defaultValues: {},
    // validators: {
    //   onChange: onSubmitValidator,
    // },
    onSubmit: ({ value }) => {
      console.info(value)
    },
  })

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      e.stopPropagation()
      form.handleSubmit()
    },
    [form]
  )

  return (
    <div className='mx-auto w-full max-w-2xl'>
      {/* Stepper */}
      <StepperComponent />
      {/* Form card */}
    </div>
  )
}

const steps = [
  { title: 'Customer', value: 'customer' },
  { title: 'Products', value: 'products' },
  { title: 'Details', value: 'details' },
  { title: 'Publish', value: 'publish' },
]

const StepperComponent = () => {
  return (
    <Stepper
      className='space-y-8'
      defaultValue={2}
      indicators={{
        completed: <Check className='size-4' />,
        loading: <LoaderCircleIcon className='size-4 animate-spin' />,
      }}
    >
      <StepperNav>
        {steps.map((step, index) => (
          <StepperItem className='relative flex-1 items-start' key={step.value} step={index + 1}>
            <StepperTrigger className='flex flex-col gap-2.5'>
              <StepperIndicator>{index + 1}</StepperIndicator>
              <StepperTitle>{step.title}</StepperTitle>
            </StepperTrigger>
            {steps.length > index + 1 && (
              <StepperSeparator className='absolute inset-x-0 top-3 left-[calc(50%+0.875rem)] m-0 group-data-[orientation=horizontal]/stepper-nav:w-[calc(100%-2rem+0.225rem)] group-data-[orientation=horizontal]/stepper-nav:flex-none group-data-[state=completed]/step:bg-primary' />
            )}
          </StepperItem>
        ))}
      </StepperNav>
      <StepperPanel className='text-sm'>
        {steps.map((step, index) => (
          <StepperContent
            className='flex items-center justify-center'
            key={step.value}
            value={index + 1}
          >
            {step.value === 'customer' ? (
              <CustomerStep />
            ) : step.value === 'products' ? (
              <ProductsStep />
            ) : step.value === 'details' ? (
              <DetailsStep />
            ) : (
              <PublishStep />
            )}
          </StepperContent>
        ))}
      </StepperPanel>
    </Stepper>
  )
}
