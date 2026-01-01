import { StandardSchemaV1Issue } from '@tanstack/react-form'
import z from 'zod'

export const scrollToAndFocusFirstInvalidField = (
  formId: string,
  fieldErrors: Record<string, z.core.$ZodIssue[] | StandardSchemaV1Issue[]>
) => {
  if (!fieldErrors || Object.keys(fieldErrors).length === 0) return

  // Ensure formId is used as a valid CSS selector
  const selectorPrefix = formId.startsWith('#') || formId.startsWith('.') ? formId : `#${formId}`

  const inputs = Array.from(
    document.querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLButtonElement
    >(
      `${selectorPrefix} input,
       ${selectorPrefix} textarea,
       ${selectorPrefix} select,
       ${selectorPrefix} button[role="combobox"],
       ${selectorPrefix} button[role="switch"],
       ${selectorPrefix} button[role="checkbox"],
       ${selectorPrefix} button[role="radio"],
       ${selectorPrefix} [role="radiogroup"] button[role="radio"],
       ${selectorPrefix} [role="slider"]`
    )
  )

  const firstInput = inputs.find(input => {
    const name = input.getAttribute('name')
    if (name && name in fieldErrors) return true

    // Check parent for composite components (like RadioGroup)
    const parentWithName = input.closest('[name]')
    if (parentWithName) {
      const parentName = parentWithName.getAttribute('name')
      return parentName && parentName in fieldErrors
    }

    return false
  })

  if (!firstInput) return

  // Smooth scroll with a slight delay to ensure it completes
  firstInput.scrollIntoView({
    behavior: 'smooth',
    block: 'center',
    inline: 'nearest',
  })

  // Delay focus/click to ensure scroll completes smoothly
  setTimeout(() => {
    // For button-based components (shadcn), click to open/activate
    if (firstInput instanceof HTMLButtonElement) {
      const role = firstInput.getAttribute('role')

      // Only auto-click for combobox to open dropdown
      // Don't auto-click switches/checkboxes as it changes their value
      if (role === 'combobox') {
        firstInput.click()
      } else {
        firstInput.focus()
      }
    } else {
      // Standard inputs - just focus
      firstInput.focus()
    }
  }, 300)
}
