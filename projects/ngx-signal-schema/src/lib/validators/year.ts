import {maxLength, minLength, pattern, SchemaPath} from "@angular/forms/signals";
import {ErrorOption} from './error-options';

const isIntegerTextRegex = /^\d*$/

/**
 * Validates a year text field (exactly 4 digits, e.g., "2023").
 *
 * It ensures the value:
 * 1. Has a maximum length of 4 characters.
 * 2. Has a minimum length of 4 characters.
 * 3. Consists only of digits.
 *
 * @param fieldPath - The schema path to the year field to validate.
 *
 * @param config - Provides custom error options for validation errors.
 *
 * @remarks
 * A custom error kind overrides the default kind for all three checks. If only a
 * custom message is provided, the default kinds remain `minLength`, `maxLength`,
 * and `year`.
 *
 * @example
 * year(path.birthYear);
 *
 * @category Validators
 */
export function year<T extends string>(fieldPath: SchemaPath<T>, config?: ErrorOption): void {
    if (config?.error?.kind) {
        maxLength(fieldPath, 4, {error: {kind: config.error.kind, message: config?.error?.message}})
        minLength(fieldPath, 4, {error: {kind: config.error.kind, message: config?.error?.message}})
    } else {
        maxLength(fieldPath, 4, {message: config?.error?.message})
        minLength(fieldPath, 4, {message: config?.error?.message})
    }
    pattern(
        fieldPath,
        isIntegerTextRegex,
        {error: {kind: config?.error?.kind ?? 'year', message: config?.error?.message}}
    )
}
