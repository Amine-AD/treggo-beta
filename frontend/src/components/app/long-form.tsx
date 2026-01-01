import { useForm } from '@tanstack/react-form'
import { useCallback } from 'react'
import z from 'zod'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { scrollToAndFocusFirstInvalidField } from '@/lib/form-utils/dom-focus-util'

const schemaFields = z.object({
  name: z.string().min(1, 'Product name is required'),
  sku: z.string().min(1, 'SKU is required'),
  brand: z.string().min(0), // use empty string instead of optional
  supplier: z.string().min(0),
  description: z.string().min(1, 'Description is required'),
  category: z.string().min(1, 'Category is required'),
  condition: z.string().min(1, 'Condition is required'),
  price: z.string().min(1, 'Price must be at least 1'),
  quantity: z.string().min(1, 'Quantity must be at least 1'),
  weight: z.string().min(1, 'Weight must be at least 1kg'),
  color: z.string().min(0),
  size: z.string().min(0),
  material: z.string().min(0),
  dimensions: z.string().min(0),
  warranty: z.string().min(0),
  notes: z.string().min(0),
  featured: z.boolean(),
})

export const LongForm = () => {
  const form = useForm({
    defaultValues: {
      name: '',
      sku: '',
      description: '',
      category: '',
      price: '',
      quantity: '0',
      weight: '0',
      dimensions: '',
      color: '',
      size: '',
      material: '',
      brand: '',
      warranty: '',
      featured: false,
      condition: '',
      supplier: '',
      notes: '',
    },
    validators: {
      onSubmit: schemaFields,
    },
    onSubmit: ({ value }) => {
      console.info(value)
    },
    onSubmitInvalid: ({ formApi }) => {
      const errorMap = formApi.state.errorMap.onSubmit
      if (errorMap) scrollToAndFocusFirstInvalidField('#long-form', errorMap)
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
    <Card className='mx-auto w-full'>
      <CardHeader>
        <CardTitle>Product Details</CardTitle>
        <CardDescription>Fill in all the information below to create a new product</CardDescription>
      </CardHeader>
      <CardContent>
        <form id={'long-form'} onSubmit={handleSubmit}>
          <FieldGroup>
            {/* Text Input Fields */}
            <div className='grid grid-cols-2 gap-4'>
              <form.Field name='name'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Product Name *</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='Product name'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name='sku'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>SKU *</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='SKU'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name='brand'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Brand</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='Brand name'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name='supplier'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Supplier</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='Supplier name'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>
            </div>

            {/* Textarea */}
            <form.Field name='description'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Description *</FieldLabel>
                    <Textarea
                      aria-invalid={isInvalid}
                      className='resize-none'
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      placeholder='Product description'
                      rows={3}
                      value={field.state.value}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>

            {/* Select Fields */}
            <div className='grid grid-cols-2 gap-4'>
              <form.Field name='category'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Category *</FieldLabel>
                      <Select onValueChange={field.handleChange} value={field.state.value}>
                        <SelectTrigger
                          aria-invalid={isInvalid}
                          name={field.name}
                          onBlur={field.handleBlur}
                        >
                          <SelectValue placeholder='Select category' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='electronics'>Electronics</SelectItem>
                          <SelectItem value='clothing'>Clothing</SelectItem>
                          <SelectItem value='home'>Home & Garden</SelectItem>
                          <SelectItem value='books'>Books</SelectItem>
                        </SelectContent>
                      </Select>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name='condition'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel>Condition *</FieldLabel>
                      <Select onValueChange={field.handleChange} value={field.state.value}>
                        <SelectTrigger
                          aria-invalid={isInvalid}
                          name={field.name}
                          onBlur={field.handleBlur}
                        >
                          <SelectValue placeholder='Select condition' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='new'>New</SelectItem>
                          <SelectItem value='refurbished'>Refurbished</SelectItem>
                          <SelectItem value='used'>Used</SelectItem>
                        </SelectContent>
                      </Select>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>
            </div>

            {/* Number/Currency Fields */}
            <div className='grid grid-cols-2 gap-4'>
              <form.Field name='price'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Price ($) *</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='0.00'
                        step='0.01'
                        type='number'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name='quantity'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Quantity *</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='0'
                        type='number'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name='weight'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Weight (lbs)</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='0.00'
                        step='0.01'
                        type='number'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>
            </div>

            {/* Additional Text Fields */}
            <div className='grid grid-cols-2 gap-4'>
              <form.Field name='color'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Color</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='e.g., Red, Blue, Black'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name='size'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Size</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='e.g., S, M, L, XL'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name='material'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Material</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='e.g., Cotton, Polyester'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name='dimensions'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Dimensions</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='L x W x H'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name='warranty'>
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Warranty</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder='e.g., 1 year'
                        value={field.state.value}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>
            </div>

            {/* Textarea Notes */}
            <form.Field name='notes'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Internal Notes</FieldLabel>
                    <Textarea
                      aria-invalid={isInvalid}
                      className='resize-none'
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      placeholder='Internal notes for team'
                      rows={2}
                      value={field.state.value}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>

            {/* Checkbox */}
            <form.Field name='featured'>
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <FieldGroup data-slot='checkbox-group'>
                    <Field data-invalid={isInvalid} orientation='horizontal'>
                      <div className='flex items-center space-x-2'>
                        <Checkbox
                          aria-invalid={isInvalid}
                          checked={field.state.value}
                          id={'featured'}
                          name={field.name}
                        />
                        <FieldLabel className='!mt-0' htmlFor='featured'>
                          Mark as Featured Product
                        </FieldLabel>
                      </div>
                    </Field>
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </FieldGroup>
                )
              }}
            </form.Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className='flex gap-2'>
        <Button onClick={() => form.reset()} type='button' variant='outline'>
          Reset
        </Button>
        <form.Subscribe selector={state => [state.canSubmit, state.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <Button disabled={!canSubmit} form={'long-form'} type='submit'>
              {isSubmitting ? 'Creating...' : 'Create Product'}
            </Button>
          )}
        </form.Subscribe>
      </CardFooter>
    </Card>
  )
}
