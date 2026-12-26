---
editUrl: false
next: false
prev: false
title: "uniqueCandidate"
---

> **uniqueCandidate**\<`Draft`, `Item`, `Id`\>(`path`, `options`): `void`

Defined in: projects/ngx-signal-schema/src/lib/validators/unique-candidate.ts:45

Checks whether a draft's selected keys conflict with any stored item.
The draft is validated without adding it to the stored collection.

Keys, normalization, and filtering empty keys are controlled by `keys`.
Keys use `Map`'s SameValueZero semantics: `NaN` matches `NaN`, `-0` matches `0`,
and numeric `0` differs from string `'0'`. A stored item is excluded only when
`excludeId` identifies exactly one item using strict equality.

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

`items` is a signal containing the current readonly stored items. `keys` selects
zero or more string or number keys from the draft or an item. Provide `identity`
and `excludeId` together to exclude one uniquely identified stored item;
`excludeId: null` excludes nothing. `error` customizes the conflict kind and
message; by default the error is `{ kind: 'uniqueCandidate' }`.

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
