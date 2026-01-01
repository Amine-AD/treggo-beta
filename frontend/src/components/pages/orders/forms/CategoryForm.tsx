import {
  insertCategorySchema,
  type TCategoryInsert,
  type TCategoryUpdate,
  updateCategorySchema,
} from '@backend/src/db/schemas/category-schemas'
import { TCategory } from '@backend/src/helper/shared-types'
import { useForm } from '@tanstack/react-form'
import { QueryClient, useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import { toast } from 'sonner'
import { createCategory, updateCategory } from '@/apis/categories'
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
import { Textarea } from '@/components/ui/textarea'
import { ValidationError } from '@/lib/api-error-utils'
import { scrollToAndFocusFirstInvalidField } from '@/lib/form-utils/dom-focus-util'
import { groupZodErrors } from '@/lib/form-utils/zod-error-grouper'

type FormValues = TCategoryInsert | TCategoryUpdate

export const CategoryForm = ({
  queryClient,
  category,
}: {
  queryClient: QueryClient
  category?: TCategory
}) => {
  const navigate = useNavigate()

  const categoryId = category?.id ? String(category.id) : undefined

  const isEdit = !!category

  const createCategoryMutation = useMutation({
    mutationKey: ['categories', 'create'],
    mutationFn: createCategory,
  })

  const updateCategoryMutation = useMutation({
    mutationKey: ['categories', 'update', categoryId],
    mutationFn: updateCategory,
  })

  const defaultValues: FormValues = {
    name: category?.name ?? '',
    description: category?.description ?? null,
  }

  const onSubmitValidator = isEdit ? updateCategorySchema : insertCategorySchema

  const handleFormSubmition = async (value: FormValues) => {
    if (isEdit && categoryId) {
      return await updateCategoryMutation.mutateAsync({
        categoryId,
        category: value as TCategoryUpdate,
      })
    }
    return await createCategoryMutation.mutateAsync(value as TCategoryInsert)
  }

  const form = useForm({
    defaultValues,
    validators: {
      onChange: onSubmitValidator,
    },
    onSubmit: async ({ formApi, value }) => {
      try {
        const result = await handleFormSubmition(value)
        if (isEdit) queryClient.setQueryData(['categories', categoryId], result)
        await queryClient.invalidateQueries({ queryKey: ['categories'] })
        if (!isEdit) formApi.reset()
        navigate({ to: '/categories' })
        toast.success(isEdit ? 'Category updated successfully!' : 'Category created successfully!')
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
          scrollToAndFocusFirstInvalidField('#category-form', fieldErrors)
          toast.error(isEdit ? 'Failed to update category.' : 'Failed to create category.')
        }
      }
    },
    onSubmitInvalid: ({ formApi }) => {
      const errorMap = formApi.state.errorMap.onChange
      if (errorMap) scrollToAndFocusFirstInvalidField('#category-form', errorMap)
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
        <CardTitle>Category Details</CardTitle>
        <CardDescription>Fill in the information below to create a new category</CardDescription>
      </CardHeader>
      <CardContent>
        <form id={'category-form'} onSubmit={handleSubmit}>
          <FieldGroup>
            <form.Field name='name'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Category Name</FieldLabel>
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
            <form.Field name='description'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      Description <span className='text-muted-foreground'>(Optional)</span>
                    </FieldLabel>
                    <Textarea
                      aria-invalid={isInvalid}
                      className='resize-none'
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      placeholder='e.g., A curated selection of the latest electronics, from smartphones and laptops to smart home devices and accessories.'
                      rows={4}
                      value={field.state.value ?? ''}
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
              <Button disabled={!canSubmit} form={'category-form'} type='submit'>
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
