---
editUrl: false
next: false
prev: false
title: "year"
---

> **year**\<`T`\>(`fieldPath`, `config?`): `void`

Defined in: projects/ngx-signal-schema/src/lib/validators/year.ts:28

Validates a year text field (exactly 4 digits, e.g., "2023").

It ensures the value:
1. Has a maximum length of 4 characters.
2. Has a minimum length of 4 characters.
3. Consists only of digits.

## Type Parameters

### T

`T` *extends* `string`

## Parameters

### fieldPath

`SchemaPath`\<`T`\>

The schema path to the year field to validate.

### config?

[`ErrorOption`](/ngx-signal-schema/api/other/erroroption/)

Provides custom error options for validation errors.

## Returns

`void`

## Remarks

A custom error kind overrides the default kind for all three checks. If only a
custom message is provided, the default kinds remain `minLength`, `maxLength`,
and `year`.

## Example

```ts
year(path.birthYear);
```
