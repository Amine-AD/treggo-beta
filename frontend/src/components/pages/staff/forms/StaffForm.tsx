import { USER_ROLES_WITHOUT_OWNER } from '@backend/src/constants/roles'
import {
  insertUserSchema,
  type TUser,
  type TUserInsert,
  type TUserUpdate,
  updateUserSchema,
} from '@backend/src/db/schemas/user-schemas'
import { useForm } from '@tanstack/react-form'
import { QueryClient, useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import { toast } from 'sonner'
import { createUser, updateUser } from '@/apis/users'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { ValidationError } from '@/lib/api-error-utils'
import { scrollToAndFocusFirstInvalidField } from '@/lib/form-utils/dom-focus-util'
import { groupZodErrors } from '@/lib/form-utils/zod-error-grouper'

const roleList = Object.values(USER_ROLES_WITHOUT_OWNER).map(role => ({
  name: role.split('_')[1],
  value: role,
}))

type RoleType = (typeof USER_ROLES_WITHOUT_OWNER)[keyof typeof USER_ROLES_WITHOUT_OWNER]

type FormValues = TUserInsert | TUserUpdate

type StaffFormProps = {
  queryClient: QueryClient
  staff?: TUser
}

export const StaffForm = ({ queryClient, staff }: StaffFormProps) => {
  const navigate = useNavigate()

  const userId = staff?.id ? String(staff.id) : undefined

  const isEdit = !!staff

  const createStaffMutation = useMutation({
    mutationKey: ['staff-list', 'create'],
    mutationFn: createUser,
  })

  const updateStaffMutation = useMutation({
    mutationKey: ['staff-list', 'update', userId],
    mutationFn: updateUser,
  })

  const defaultValues: FormValues =
    isEdit && staff
      ? {
          name: staff.name,
          email: staff.email,
          phoneNumber: staff.phoneNumber,
        }
      : {
          name: '',
          email: null,
          phoneNumber: null,
          role: undefined,
        }

  const onSubmitValidator = isEdit ? updateUserSchema : insertUserSchema

  const handleFormSubmition = async (value: FormValues) => {
    if (isEdit && userId) {
      return await updateStaffMutation.mutateAsync({
        userId,
        user: value as TUserUpdate,
      })
    }
    return await createStaffMutation.mutateAsync(value as TUserInsert)
  }

  const form = useForm({
    defaultValues,
    validators: {
      onChange: onSubmitValidator,
    },
    onSubmit: async ({ formApi, value }) => {
      try {
        const result = await handleFormSubmition(value)
        if (isEdit) await queryClient.setQueryData(['staff-list', userId], result)
        await queryClient.invalidateQueries({ queryKey: ['staff-list'] })
        if (!isEdit) formApi.reset()
        navigate({ to: '/staff-list' })
        toast.success(isEdit ? 'Staff updated successfully!' : 'Staff created successfully!')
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
          scrollToAndFocusFirstInvalidField('#staff-form', fieldErrors)
          toast.error(isEdit ? 'Failed to update staff.' : 'Failed to create staff.')
        }
      }
    },
    onSubmitInvalid: ({ formApi }) => {
      const errorMap = formApi.state.errorMap.onChange
      if (errorMap) scrollToAndFocusFirstInvalidField('#staff-form', errorMap)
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
        <CardTitle>Staff Details</CardTitle>
        <CardDescription>Fill in the information below to create a new staff</CardDescription>
      </CardHeader>
      <CardContent>
        <form id={'staff-form'} onSubmit={handleSubmit}>
          <FieldGroup>
            <form.Field name='name'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Staff Name</FieldLabel>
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
            <form.Field name='email'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                    <Input
                      aria-invalid={isInvalid}
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      placeholder='e.g., Electronics, Clothing, Home & Garden'
                      value={field.state.value ?? ''}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>
            <form.Field name='phoneNumber'>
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
                      value={field.state.value ?? ''}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>
            <form.Field name='role'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Role</FieldLabel>
                    <Select
                      defaultValue={isEdit ? staff.role : ''}
                      name={field.name}
                      onValueChange={value => {
                        field.handleChange(value as RoleType)
                      }}
                      value={field.state.value}
                    >
                      <SelectTrigger aria-invalid={isInvalid} disabled={isEdit} id={field.name}>
                        <SelectValue className='capitalize' placeholder='Select role' />
                      </SelectTrigger>
                      <SelectContent>
                        {roleList.map(role => (
                          <SelectItem className='capitalize' key={role.value} value={role.value}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
              <Button disabled={!canSubmit} form={'staff-form'} type='submit'>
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
