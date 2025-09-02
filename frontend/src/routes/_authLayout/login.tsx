import { createFileRoute } from '@tanstack/react-router'
import { useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAppForm } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { loginFn } from '@/lib/api'
import { loginSchema } from '../../../../backend/src/db/schema/users'

export const Route = createFileRoute('/_authLayout/login')({
  component: Login,
})

function Login() {
  const form = useAppForm({
    defaultValues: {
      identifier: '',
      password: '',
    },
    validators: {
      onChange: loginSchema,
    },
    onSubmit: async ({ value }) => {
      const res = await loginFn(value)
      console.info('res', res)
      // if (res.success) {
      //   await queryClient.invalidateQueries({ queryKey: ["posts"] })
      //   router.invalidate()
      //   await navigate({ to: "/post", search: { id: res.data.postId } })
      //   return
      // } else {
      //   if (!res.isFormError) {
      //     toast.error('Failed to create post', { description: res.error })
      //   }
      //   form.setErrorMap({
      //     onSubmit: res.isFormError ? res.error : 'Unexpeted error',
      //   })
      // }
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
            <form.AppForm>
              <form onSubmit={handleSubmit}>
                <div className='flex flex-col gap-6'>
                  <form.AppField name='identifier'>
                    {field => (
                      <field.FormItem>
                        <field.FormLabel>Email/Phone</field.FormLabel>
                        <field.FormControl>
                          <Input
                            onBlur={field.handleBlur}
                            onChange={e => field.handleChange(e.target.value)}
                            placeholder='Email/Phone'
                            value={field.state.value}
                          />
                        </field.FormControl>
                        <field.FormMessage />
                      </field.FormItem>
                    )}
                  </form.AppField>
                  <form.AppField name='password'>
                    {field => (
                      <field.FormItem>
                        <field.FormLabel>Password</field.FormLabel>
                        <field.FormControl>
                          <Input
                            onBlur={field.handleBlur}
                            onChange={e => field.handleChange(e.target.value)}
                            placeholder='********'
                            value={field.state.value}
                          />
                        </field.FormControl>
                        <field.FormMessage />
                      </field.FormItem>
                    )}
                  </form.AppField>
                  <form.Subscribe selector={state => [state.canSubmit, state.isSubmitting]}>
                    {([canSubmit, isSubmitting]) => (
                      <Button className='w-full' disabled={!canSubmit} type='submit'>
                        {isSubmitting ? 'Logging in...' : 'Login'}
                      </Button>
                    )}
                  </form.Subscribe>
                </div>
              </form>
            </form.AppForm>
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
        By clicking continue, you agree to our <a href='#'>Terms of Service</a> and{' '}
        <a href='#'>Privacy Policy</a>.
      </div>
    </div>
  )
}
