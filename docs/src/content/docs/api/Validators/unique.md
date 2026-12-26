---
editUrl: false
next: false
prev: false
title: "unique"
---

> **unique**\<`S`, `T`\>(`fieldPath`, `options?`): `void`

Defined in: projects/ngx-signal-schema/src/lib/validators/unique.ts:103

The `unique` validator checks if all items within an array are unique.
If duplicates are found, it generates validation errors.

### Default behavior
- **Strings**: Trimmed and compared case-insensitively.
- **Other types**: Compared using strict equality (`===`).

Provide `keys` to compare one or more string or number keys per array item.
A row may repeat its own keys; rows that share any key are considered duplicates.
Key normalization and filtering empty keys are the selector's responsibility.
Keys are compared using `Map`'s SameValueZero semantics (`NaN` matches `NaN`,
`-0` matches `0`, and numeric `0` differs from string `'0'`). `keys` and `equalFn`
are mutually exclusive.

### Error reporting
Each item found to be duplicated receives at most one error. This can be configured
using the `destination` option.

## Type Parameters

### S

`S` *extends* `T`[] \| `null` \| `undefined`

The type of the schema path, extending `T[]`, or being null/undefined.

### T

`T` = `ArrayItem`\<`S`\>

The type of the elements in the array.

## Parameters

### fieldPath

`SchemaPath`\<`S`\>

The schema path to the raw array containing the items to validate.

### options?

ErrorOption & (UniqueComparison\<T\> & \{ destination?: ValidationDestination \| Signal\<ValidationDestination\> \| (() =\> ValidationDestination) \| undefined; \})

Configuration options for the validator.

## Returns

`void`

## Remarks

- `error` customizes the error kind and message; the default kind is `unique`.
- `equalFn` determines equality between two items and is mutually exclusive with `keys`.
- `keys` selects one or more keys per item and is mutually exclusive with `equalFn`.
- `destination` determines where validation errors are attached:
  - `'items'`: (Default) The error is attached only to the individual items that are duplicated. Useful for highlighting the specific problematic fields.
  - `'container'`: The error is attached only to the array itself. Useful for showing a single summary error.
  - `'both'`: The error is attached to both the array and the duplicated items.
  - `() => 'container' | 'items' | 'both'`: A function that returns the destination.
  - `Signal<'container' | 'items' | 'both'>`: A signal that provides the destination.

## Examples

```ts
// Basic usage with strings (case-insensitive, trimmed by default)
schema<string[]>(path => {
  unique(path);
});
```

```ts
// Custom equality function and error message
interface User { id: number; name: string; }
schema<User[]>(path => {
  unique(path, {
    equalFn: (a, b) => a.id === b.id,
    error: { message: 'User IDs must be unique' }
  });
});
```

```ts
interface Contact { name: string; emails: string[]; }
schema<Contact[]>(path => {
  unique(path, {
    keys: contact => contact.emails.map(email => email.trim().toLowerCase())
  });
});
```

```ts
// Attach errors only to the array container
schema<string[]>(path => {
  unique(path, { destination: 'container' });
});
```

```ts
// Using a signal for dynamic destination
const dest = signal<'container' | 'items'>('items');
schema<string[]>(path => {
  unique(path, { destination: dest });
});
```
