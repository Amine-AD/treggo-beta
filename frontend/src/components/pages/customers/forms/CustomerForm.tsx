import {
  insertCustomerSchema,
  type TCustomer,
  type TCustomerInsert,
  type TCustomerUpdate,
  updateCustomerSchema,
} from '@backend/src/db/schemas/customer-schemas'
import { useForm } from '@tanstack/react-form'
import { QueryClient, useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import { toast } from 'sonner'
import { createCustomer, updateCustomer } from '@/apis/customers'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ValidationError } from '@/lib/api-error-utils'
import { scrollToAndFocusFirstInvalidField } from '@/lib/form-utils/dom-focus-util'
import { groupZodErrors } from '@/lib/form-utils/zod-error-grouper'

type FormValues = TCustomerInsert | TCustomerUpdate

export const CustomerForm = ({
  queryClient,
  customer,
}: {
  queryClient: QueryClient
  customer?: TCustomer
}) => {
  const navigate = useNavigate()

  const customerId = customer?.id ? String(customer.id) : undefined

  const isEdit = !!customer

  const createCustomerMutation = useMutation({
    mutationKey: ['customers', 'create'],
    mutationFn: createCustomer,
  })

  const updateCustomerMutation = useMutation({
    mutationKey: ['customers', 'update', customerId],
    mutationFn: updateCustomer,
  })

  const defaultValues: FormValues = {
    name: customer?.name ?? '',
    address: customer?.address ?? '',
    city: customer?.city ?? '',
    phone: customer?.phone ?? '',
  }

  const onSubmitValidator = isEdit ? updateCustomerSchema : insertCustomerSchema

  const handleFormSubmition = async (value: FormValues) => {
    if (isEdit && customerId) {
      return await updateCustomerMutation.mutateAsync({
        customerId,
        customer: value as TCustomerUpdate,
      })
    }
    return await createCustomerMutation.mutateAsync(value as TCustomerInsert)
  }

  const form = useForm({
    defaultValues,
    validators: {
      onChange: onSubmitValidator,
    },
    onSubmit: async ({ formApi, value }) => {
      try {
        const result = await handleFormSubmition(value)
        if (isEdit) await queryClient.setQueryData(['customers', customerId], result)
        await queryClient.invalidateQueries({ queryKey: ['customers'] })
        if (!isEdit) formApi.reset()
        navigate({ to: '/customers' })
        toast.success(isEdit ? 'Customer updated successfully!' : 'Customer created successfully!')
      } catch (error) {
        console.error('error:', error)
        if (error instanceof ValidationError) {
          const fieldErrors = groupZodErrors(error.zodError.issues)
          formApi.setErrorMap({
            onChange: {
              form: 'Invalid data',
              fields: fieldErrors,
            },
          })
          scrollToAndFocusFirstInvalidField('#customer-form', fieldErrors)
          toast.error(isEdit ? 'Failed to update customer.' : 'Failed to create customer.')
        }
      }
    },
    onSubmitInvalid: ({ formApi }) => {
      const errorMap = formApi.state.errorMap.onChange
      if (errorMap) scrollToAndFocusFirstInvalidField('#customer-form', errorMap)
    },
  })

  const buttonText = (isSubmitting: boolean) => {
    if (isEdit) {
      return isSubmitting ? 'Saving' : 'Save'
    }
    return isSubmitting ? 'Creating' : 'Create'
  }

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      e.stopPropagation()
      form.handleSubmit()
    },
    [form]
  )

  return (
    <Card className='mx-auto w-full max-w-lg'>
      <CardHeader>
        <CardTitle>Customer Details</CardTitle>
        <CardDescription>Fill in the information below to create a new customer</CardDescription>
      </CardHeader>
      <CardContent>
        <form id={'customer-form'} onSubmit={handleSubmit}>
          <FieldGroup>
            <form.Field name='name'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Customer Name</FieldLabel>
                    <Input
                      aria-invalid={isInvalid}
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      placeholder='e.g., Electronics, Clothing, Home & Garden'
                      value={field.state.value}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>

            <form.Field name='phone'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Phone Number</FieldLabel>
                    <Input
                      aria-invalid={isInvalid}
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      placeholder='e.g., Electronics, Clothing, Home & Garden'
                      value={field.state.value}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>

            <form.Field name='address'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Address</FieldLabel>
                    <Input
                      aria-invalid={isInvalid}
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      placeholder='e.g., Electronics, Clothing, Home & Garden'
                      value={field.state.value}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>

            <form.Field name='city'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>City</FieldLabel>
                    <Input
                      aria-invalid={isInvalid}
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      placeholder='e.g., Electronics, Clothing, Home & Garden'
                      value={field.state.value}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation='horizontal'>
          <Button onClick={() => form.reset()} type='button' variant='outline'>
            Cancel
          </Button>
          <form.Subscribe selector={state => [state.canSubmit, state.isSubmitting]}>
            {([canSubmit, isSubmitting]) => (
              <Button disabled={!canSubmit} form={'customer-form'} type='submit'>
                {isSubmitting && <Spinner />}
                {buttonText(isSubmitting)}
              </Button>
            )}
          </form.Subscribe>
        </Field>
      </CardFooter>
    </Card>
  )
}
