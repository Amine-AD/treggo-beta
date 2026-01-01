import { loginSchema } from '@backend/src/helper/schema-validation'
import { IconEye, IconEyeOff } from '@tabler/icons-react'
import { useForm } from '@tanstack/react-form'
import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { loginQuery, userQueryOptions } from '@/apis/auth'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { ApiError, ValidationError } from '@/lib/api-error-utils'
import { scrollToAndFocusFirstInvalidField } from '@/lib/form-utils/dom-focus-util'
import { groupZodErrors } from '@/lib/form-utils/zod-error-grouper'

export const Route = createFileRoute('/_authLayout/login')({
  component: Login,
})

function Login() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [isPasswordOff, setIsPasswordOff] = useState(true)

  const form = useForm({
    defaultValues: {
      identifier: 'carousel.warehouse@gmail.com',
      password: '12345678',
    },
    validators: {
      onChange: loginSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const res = await loginQuery(value)
        queryClient.clear()
        await queryClient.fetchQuery(userQueryOptions())
        navigate({ to: search.redirect })
        toast.success(res.message)
      } catch (error) {
        console.error('error:', error)
        if (error instanceof ValidationError) {
          const fieldErrors = groupZodErrors(error.zodError.issues)
          formApi.setErrorMap({
            onSubmit: {
              form: `Please fix ${Object.keys(fieldErrors).length} validation error${
                Object.keys(fieldErrors).length > 1 ? 's' : ''
              }`,
              fields: fieldErrors,
            },
          })
          scrollToAndFocusFirstInvalidField('#login-form', fieldErrors)
          toast.error('Fail to login. Please try again.')
        } else if (error instanceof ApiError) {
          formApi.setErrorMap({
            onSubmit: {
              form: error.message,
              fields: {},
            },
          })
          return
        } else {
          formApi.setErrorMap({
            onSubmit: {
              form: 'An unexpected client error occurred. Please try again.',
              fields: {},
            },
          })
        }
      }
    },
    onSubmitInvalid: ({ formApi }) => {
      const errorMap = formApi.state.errorMap.onChange
      if (errorMap) scrollToAndFocusFirstInvalidField('#login-form', errorMap)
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
    <div className='flex flex-col gap-6'>
      <Card className='overflow-hidden p-0'>
        <CardContent className='grid p-0 md:grid-cols-2'>
          <div className='flex flex-col gap-6 px-6 py-24 md:px-8'>
            <div className='flex flex-col items-center text-center'>
              <h1 className='font-bold text-2xl'>Welcome back</h1>
              <p className='text-balance text-muted-foreground'>Login to your Acme Inc account</p>
            </div>
            <form className='flex flex-col gap-6' id={'login-form'} onSubmit={handleSubmit}>
              <form.Subscribe selector={state => [state.errorMap]}>
                {([errorMap]) =>
                  errorMap.onSubmit ? (
                    <Alert variant='destructive'>
                      <AlertDescription>{errorMap.onSubmit} 😔</AlertDescription>
                    </Alert>
                  ) : null
                }
              </form.Subscribe>
              <FieldGroup>
                <form.Field name='identifier'>
                  {field => {
                    const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Identifier</FieldLabel>
                        <Input
                          aria-invalid={isInvalid}
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={e => field.handleChange(e.target.value)}
                          placeholder='Email or phone number'
                          value={field.state.value}
                        />
                        {isInvalid && <FieldError errors={field.state.meta.errors} />}
                      </Field>
                    )
                  }}
                </form.Field>
                <form.Field name='password'>
                  {field => {
                    const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                        <InputGroup>
                          <InputGroupInput
                            aria-invalid={isInvalid}
                            id={field.name}
                            name={field.name}
                            onBlur={field.handleBlur}
                            onChange={e => field.handleChange(e.target.value)}
                            placeholder='********'
                            type={isPasswordOff ? 'password' : 'text'}
                            value={field.state.value}
                          />
                          <InputGroupAddon align='inline-end'>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <InputGroupButton
                                  aria-label='Info'
                                  onClick={() => setIsPasswordOff(!isPasswordOff)}
                                  size='icon-xs'
                                  variant='ghost'
                                >
                                  {isPasswordOff ? <IconEye /> : <IconEyeOff />}
                                </InputGroupButton>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{isPasswordOff ? 'Show password' : 'Hide password'}</p>
                              </TooltipContent>
                            </Tooltip>
                          </InputGroupAddon>
                        </InputGroup>

                        {isInvalid && <FieldError errors={field.state.meta.errors} />}
                      </Field>
                    )
                  }}
                </form.Field>
              </FieldGroup>

              <form.Subscribe selector={state => [state.canSubmit, state.isSubmitting]}>
                {([canSubmit, isSubmitting]) => (
                  <Button
                    className='w-full'
                    disabled={!canSubmit}
                    form={'login-form'}
                    type='submit'
                  >
                    {isSubmitting && <Spinner />}
                    Login
                  </Button>
                )}
              </form.Subscribe>
            </form>
          </div>
          <div className='relative hidden bg-muted md:block'>
            <div className='h-full w-full bg-gray-200' />
            {/* <img
              src='/placeholder.svg'
              alt='Image'
              className='absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale'
            /> */}
          </div>
        </CardContent>
      </Card>
      <div className='text-balance text-center text-muted-foreground text-xs *:[a]:underline *:[a]:underline-offset-4 *:[a]:hover:text-primary'>
        By clicking continue, you agree to our <a href='/'>Terms of Service</a> and{' '}
        <a href='/'>Privacy Policy</a>.
      </div>
    </div>
  )
}
