---
editUrl: false
next: false
prev: false
title: "uniqueCandidate"
---

> **uniqueCandidate**\<`Draft`, `Item`, `Id`\>(`path`, `options`): `void`

Defined in: projects/ngx-signal-schema/src/lib/validators/unique-candidate.ts:50

Checks whether a draft's selected keys conflict with any stored item.
Reports at most one conflict error, only on the draft field. It does not
modify the stored list or enforce required input.

Like `unique()` with `keys`, it compares keys using SameValueZero (`Map`):
`NaN` matches `NaN`, `-0` matches `0`, and numeric `0` differs from string `'0'`.
Repeating a key within one value does not create an additional conflict.

## Type Parameters

### Draft

`Draft`

The value of the field being validated.

### Item

`Item`

The type of a stored item.

### Id

`Id` *extends* `string` \| `number`

The stored item's identity type.

## Parameters

### path

`SchemaPath`\<`Draft`\>

The schema path for the draft field that receives a conflict error.

### options

[`ErrorOption`](/ngx-signal-schema/api/other/erroroption/) & \{ items: Signal\<readonly Item\[\]\>; keys: (value: NoInfer\<Draft \| Item\>) =\> readonly (string \| number)\[\]; \} & (\{ identity?: undefined; excludeId?: undefined; \} \| \{ identity: (item: Item) =\> Id; excludeId: Signal\<...\>; \})

Stored items, a shared key selector, and optional identity exclusion.

- `items` is a readonly list supplied as a signal, including a `computed()`
  projection. Changes to `items` or `excludeId` revalidate an unchanged draft.
- `keys` selects zero or more string or number keys from the draft or a stored
  item. The selector controls normalization and empty-key filtering. A draft
  with no selected keys does not conflict.
- Provide `identity` and `excludeId` together. `identity` is called only for
  stored items. Exactly one item must match the current `excludeId` by strict
  equality (`===`) to be excluded. `null`, unknown IDs, and IDs shared by
  multiple items exclude nothing.
- `error` customizes the conflict kind and message. The default kind is
  `'uniqueCandidate'`, with no default message.

## Returns

`void`

## Example

```ts
interface Entry { id: number; aliases: string[]; }
const entries = signal<Entry[]>([]);
const editingId = signal<number | null>(null);
schema<string>(path => {
  uniqueCandidate(path, {
    items: entries,
    identity: entry => entry.id,
    excludeId: editingId,
    keys: value => typeof value === 'string' ? [value.trim().toLowerCase()] : value.aliases
  });
});
```
