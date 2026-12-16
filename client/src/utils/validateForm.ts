import { ZodSchema } from 'zod';

export type FieldErrors<T extends Record<string, unknown> = Record<string, unknown>> = Partial<
  Record<keyof T, string>
> &
  Record<string, string | undefined>;

export function validateWithSchema<T extends Record<string, unknown>>(
  schema: ZodSchema<T>,
  data: unknown
): { success: true; data: T; errors: FieldErrors<T> } | { success: false; errors: FieldErrors<T> } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data, errors: {} as FieldErrors<T> };
  }

  const errors: Record<string, string | undefined> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] ? String(issue.path[0]) : 'form';
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }

  return { success: false, errors: errors as FieldErrors<T> };
}
