import { $ZodIssue } from 'zod/v4/core'

export function groupZodErrors(issues: $ZodIssue[]): Record<string, $ZodIssue[]> {
  return issues.reduce(
    (acc, issue) => {
      const field = String(issue.path[0] ?? 'form')
      if (!acc[field]) acc[field] = []
      acc[field].push(issue)
      return acc
    },
    {} as Record<string, $ZodIssue[]>
  )
}
