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
import { useCallback, useEffect } from 'react'
import { toast } from 'sonner'
import { useCategoryPicker } from '@/apis/categories'
import { createProduct, updateProduct } from '@/apis/products'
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
import { UploadImage } from '@/components/upload-image'
import { ValidationError } from '@/lib/api-error-utils'
import { scrollToAndFocusFirstInvalidField } from '@/lib/form-utils/dom-focus-util'
import { groupZodErrors } from '@/lib/form-utils/zod-error-grouper'

type DefaultValuesType = TProductInsert | TProductUpdate

const statusList = Object.values(PRODUCT_STATUS_LIST)

const skuPattern: MaskPattern = {
  pattern: '###-###-###',
  transform: value => {
    const cleaned = value.replace(/[^A-Z0-9]/gi, '').toUpperCase()

    // If empty or just partial SKU, allow it to be empty
    if (cleaned.length === 0) {
      return ''
    }

    // If user is typing and it doesn't start with SKU, prepend it
    // But only if they have more than just partial SKU characters
    if (!cleaned.startsWith('SKU')) {
      // If user typed partial SKU (like "P" or "PR"), don't auto-complete
      if (cleaned.length <= 2 && 'SKU'.startsWith(cleaned)) {
        return cleaned
      }
      // Otherwise, prepend SKU to their input
      return `SKU${cleaned}`
    }

    // If it already starts with SKU, keep as is
    return cleaned
  },
}

const barcodePattern: MaskPattern = {
  pattern: '#############',
  transform: value => {
    const cleaned = value.replace(/\D/g, '')
    return cleaned
  },
}

export const ProductForm = ({
  queryClient,
  product,
}: {
  queryClient: QueryClient
  product?: TProduct
}) => {
  const { data, isError, isLoading } = useCategoryPicker()

  const categories = data?.map(item => ({ value: String(item.id), name: item.name })) ?? []

  useEffect(() => {
    if (isError) {
      console.error('Category fetch error')
      toast.error('Failed to load categories. Please refresh the page.')
    }
  }, [isError])

  const navigate = useNavigate()

  const productId = product?.id ? String(product.id) : undefined

  const isEdit = !!product

  const createProductMutation = useMutation({
    mutationKey: ['products', 'create'],
    mutationFn: createProduct,
  })

  const updateProductMutation = useMutation({
    mutationKey: ['products', 'update', productId],
    mutationFn: updateProduct,
  })

  const defaultValues: DefaultValuesType = {
    name: product?.name ?? '',
    price: product?.price ?? Number(0.0),
    status: product?.status ?? 'draft',
    categoryId: product?.categoryId ?? undefined,
    images: product?.images ?? [
      'https://cdn.pixabay.com/photo/2025/11/04/07/47/winter-woods-9935921_1280.jpg',
    ],
    sku: product?.sku ?? '',
    barcode: product?.barcode ?? '',
    quantityInStock: product?.quantityInStock ?? 1,
    lowStockThreshold: product?.lowStockThreshold ?? 0,
    description: product?.description ?? null,
  }

  const onSubmitValidator = isEdit ? updateProductSchemaTyped : insertProductSchemaTyped

  const handleFormSubmition = async (value: DefaultValuesType) => {
    if (isEdit && productId) {
      return await updateProductMutation.mutateAsync({
        productId,
        product: value as TProductUpdate,
      })
    }
    return await createProductMutation.mutateAsync(value as TProductInsert)
  }

  const form = useForm({
    defaultValues,
    validators: {
      onChange: onSubmitValidator,
    },
    onSubmit: async ({ formApi, value }) => {
      try {
        const result = await handleFormSubmition(value)
        if (isEdit) await queryClient.setQueryData(['products', productId], result)
        await queryClient.invalidateQueries({ queryKey: ['products'] })
        if (!isEdit) formApi.reset()
        navigate({ to: '/products' })
        toast.success(isEdit ? 'Product updated successfully!' : 'Product created successfully!')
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
          scrollToAndFocusFirstInvalidField('#product-form', fieldErrors)
          toast.error(isEdit ? 'Failed to update product.' : 'Failed to create product.')
        }
      }
    },
    onSubmitInvalid: ({ formApi }) => {
      const errorMap = formApi.state.errorMap.onChange
      if (errorMap) scrollToAndFocusFirstInvalidField('#product-form', errorMap)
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

  const renderCategoryOptions = () => {
    if (isLoading) {
      return (
        <SelectLabel className='flex items-center justify-center p-2'>
          <Spinner />
        </SelectLabel>
      )
    }

    if (isError) {
      return (
        <SelectItem className='text-destructive' disabled value='error'>
          Failed to load categories.
        </SelectItem>
      )
    }

    if (categories.length === 0) {
      return (
        <SelectItem disabled value='none'>
          No categories available.
        </SelectItem>
      )
    }

    return categories
      .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
      .map(category => (
        <SelectItem className='capitalize' key={category.value} value={category.value}>
          {category.name}
        </SelectItem>
      ))
  }

  return (
    <div className='mx-auto w-full max-w-2xl'>
      <Card>
        <CardContent>
          <form id={'product-form'} onSubmit={handleSubmit}>
            <FieldGroup>
              <FieldSet>
                <FieldLegend>General Information</FieldLegend>
                <FieldDescription>
                  Proident aliquip esse minim consequat irure consequat culpa sint voluptate.
                </FieldDescription>
                <FieldGroup>
                  <form.Field name='name'>
                    {field => {
                      const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>Product Name</FieldLabel>
                          <Input
                            aria-invalid={isInvalid}
                            id={field.name}
                            name={field.name}
                            onBlur={field.handleBlur}
                            onChange={e => field.handleChange(e.target.value)}
                            placeholder='e.g., Wireless Bluetooth Headphones'
                            value={field.state.value}
                          />
                          {isInvalid && <FieldError errors={field.state.meta.errors} />}
                        </Field>
                      )
                    }}
                  </form.Field>
                  <div className='grid grid-cols-2 gap-4'>
                    <form.Field name='categoryId'>
                      {field => {
                        const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor={field.name}>Category</FieldLabel>
                            <Select
                              name={field.name}
                              onValueChange={val => field.handleChange(Number(val))}
                              value={field.state.value ? String(field.state.value) : undefined}
                            >
                              <SelectTrigger
                                aria-invalid={isInvalid}
                                id={field.name}
                                onBlur={field.handleBlur}
                              >
                                <SelectValue className='capitalize' placeholder='Select category' />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>{renderCategoryOptions()}</SelectGroup>
                              </SelectContent>
                            </Select>
                            {isInvalid && <FieldError errors={field.state.meta.errors} />}
                          </Field>
                        )
                      }}
                    </form.Field>
                    <form.Field name='status'>
                      {field => {
                        const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor={field.name}>Status</FieldLabel>
                            <Select
                              name={field.name}
                              onValueChange={value =>
                                field.handleChange(value as DefaultValuesType['status'])
                              }
                              value={field.state.value}
                            >
                              <SelectTrigger aria-invalid={isInvalid} id={field.name}>
                                <SelectValue className='capitalize' placeholder='Choose status' />
                              </SelectTrigger>
                              <SelectContent>
                                {statusList.map(status => (
                                  <SelectItem className='capitalize' key={status} value={status}>
                                    {status}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {isInvalid && <FieldError errors={field.state.meta.errors} />}
                          </Field>
                        )
                      }}
                    </form.Field>
                  </div>
                  <form.Field name='description'>
                    {field => {
                      const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>
                            Description <span className='text-muted-foreground'>(Optional)</span>
                          </FieldLabel>
                          <RichText
                            aria-invalid={isInvalid}
                            id={field.name}
                            name={field.name}
                            onBlur={field.handleBlur}
                            onChange={({ editor }) =>
                              field.handleChange(editor.isEmpty ? '' : editor.getHTML())
                            }
                            value={field.state.value ?? ''}
                          />
                          {isInvalid && <FieldError errors={field.state.meta.errors} />}
                        </Field>
                      )
                    }}
                  </form.Field>
                </FieldGroup>
              </FieldSet>
              <FieldSeparator />
              <FieldSet>
                <FieldLegend>Media</FieldLegend>
                <FieldDescription>
                  Proident aliquip esse minim consequat irure consequat culpa sint voluptate.
                </FieldDescription>
                <FieldGroup>
                  <form.Field name='images'>
                    {field => {
                      const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>Product Image</FieldLabel>
                          <UploadImage
                            aria-invalid={isInvalid}
                            id={field.name}
                            name={field.name}
                            onBlur={field.handleBlur}
                            onSelect={field.handleChange}
                            value={field.state.value}
                          />
                          {isInvalid && <FieldError errors={field.state.meta.errors} />}
                        </Field>
                      )
                    }}
                  </form.Field>
                </FieldGroup>
              </FieldSet>
              <FieldSeparator />
              <FieldSet>
                <FieldLegend>Pricing</FieldLegend>
                <FieldDescription>
                  Proident aliquip esse minim consequat irure consequat culpa sint voluptate.
                </FieldDescription>
                <FieldGroup>
                  <form.Field name='price'>
                    {field => {
                      const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>Price</FieldLabel>
                          <MaskInput
                            aria-invalid={isInvalid}
                            currency='MAD'
                            id={field.name}
                            locale='fr-MA'
                            mask='currency'
                            name={field.name}
                            onBlur={field.handleBlur}
                            onValueChange={(_, unmaskedValue) => {
                              const numericPrice = Number.parseFloat(unmaskedValue) || 0
                              field.handleChange(numericPrice)
                            }}
                            placeholder='0,00'
                            value={field.state.value?.toString()}
                          />
                          {isInvalid && <FieldError errors={field.state.meta.errors} />}
                        </Field>
                      )
                    }}
                  </form.Field>
                </FieldGroup>
              </FieldSet>
              <FieldSeparator />
              <FieldSet>
                <FieldLegend>Inventory</FieldLegend>
                <FieldDescription>
                  Proident aliquip esse minim consequat irure consequat culpa sint voluptate.
                </FieldDescription>
                <FieldGroup>
                  <div className='grid grid-cols-2 gap-4'>
                    <form.Field name='sku'>
                      {field => {
                        const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor={field.name}>SKU</FieldLabel>
                            <MaskInput
                              aria-invalid={isInvalid}
                              id={field.name}
                              mask={skuPattern}
                              name={field.name}
                              onBlur={field.handleBlur}
                              onValueChange={(_, unmasked) => field.handleChange(unmasked)}
                              placeholder='e.g., PROD-100-BLU'
                              value={field.state.value ?? ''}
                            />
                            {isInvalid && <FieldError errors={field.state.meta.errors} />}
                          </Field>
                        )
                      }}
                    </form.Field>
                    <form.Field name='barcode'>
                      {field => {
                        const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor={field.name}>
                              Barcode <span className='text-muted-foreground'>(Optional)</span>
                            </FieldLabel>
                            <MaskInput
                              aria-invalid={isInvalid}
                              id={field.name}
                              mask={barcodePattern}
                              name={field.name}
                              onBlur={field.handleBlur}
                              onValueChange={(_, unmasked) => {
                                field.handleChange(unmasked === '' ? null : unmasked)
                              }}
                              placeholder='e.g., 1234567890123'
                              value={field.state.value ?? ''}
                            />
                            {isInvalid && <FieldError errors={field.state.meta.errors} />}
                          </Field>
                        )
                      }}
                    </form.Field>
                    <form.Field name='quantityInStock'>
                      {field => {
                        const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor={field.name}>Quantity In Stock</FieldLabel>
                            <InputNumber
                              aria-invalid={isInvalid}
                              id={field.name}
                              min={1}
                              name={field.name}
                              onBlur={field.handleBlur}
                              onChange={e => field.handleChange(+e.target.value)}
                              value={field.state.value}
                            />
                            {isInvalid && <FieldError errors={field.state.meta.errors} />}
                          </Field>
                        )
                      }}
                    </form.Field>
                    <form.Field name='lowStockThreshold'>
                      {field => {
                        const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor={field.name}>Low Stock Threshold</FieldLabel>
                            <InputNumber
                              aria-invalid={isInvalid}
                              id={field.name}
                              min={0}
                              name={field.name}
                              onBlur={field.handleBlur}
                              onChange={e => field.handleChange(+e.target.value)}
                              value={field.state.value}
                            />
                            {isInvalid && <FieldError errors={field.state.meta.errors} />}
                          </Field>
                        )
                      }}
                    </form.Field>
                  </div>
                </FieldGroup>
              </FieldSet>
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
                <Button disabled={!canSubmit} form={'product-form'} type='submit'>
                  {isSubmitting && <Spinner />}
                  {buttonText(isSubmitting)}
                </Button>
              )}
            </form.Subscribe>
          </Field>
        </CardFooter>
      </Card>
    </div>
  )
}
