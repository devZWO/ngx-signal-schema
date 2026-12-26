import {Signal} from '@angular/core';
import {SchemaPath, validate, ValidationError} from '@angular/forms/signals';
import {ErrorOption} from './error-options';
import {getFirstOwner} from './key-owner';

/**
 * Checks whether a draft's selected keys conflict with any stored item.
 * Reports at most one conflict error, only on the draft field. It does not
 * modify the stored list or enforce required input.
 *
 * Like `unique()` with `keys`, it compares keys using SameValueZero (`Map`):
 * `NaN` matches `NaN`, `-0` matches `0`, and numeric `0` differs from string `'0'`.
 * Repeating a key within one value does not create an additional conflict.
 *
 * @typeParam Draft - The value of the field being validated.
 * @typeParam Item - The type of a stored item.
 * @typeParam Id - The stored item's identity type.
 *
 * @param path - The schema path for the draft field that receives a conflict error.
 * @param options - Stored items, a shared key selector, and optional identity exclusion.
 *
 * - `items` is a readonly list supplied as a signal, including a `computed()`
 *   projection. Changes to `items` or `excludeId` revalidate an unchanged draft.
 * - `keys` selects zero or more string or number keys from the draft or a stored
 *   item. The selector controls normalization and empty-key filtering. A draft
 *   with no selected keys does not conflict.
 * - Provide `identity` and `excludeId` together. `identity` is called only for
 *   stored items. Exactly one item must match the current `excludeId` by strict
 *   equality (`===`) to be excluded. `null`, unknown IDs, and IDs shared by
 *   multiple items exclude nothing.
 * - `error` customizes the conflict kind and message. The default kind is
 *   `'uniqueCandidate'`, with no default message.
 *
 * @example
 * ```ts
 * interface Entry { id: number; aliases: string[]; }
 * const entries = signal<Entry[]>([]);
 * const editingId = signal<number | null>(null);
 * schema<string>(path => {
 *   uniqueCandidate(path, {
 *     items: entries,
 *     identity: entry => entry.id,
 *     excludeId: editingId,
 *     keys: value => typeof value === 'string' ? [value.trim().toLowerCase()] : value.aliases
 *   });
 * });
 * ```
 *
 * @category Validators
 */
export function uniqueCandidate<Draft, Item, Id extends string | number>(
    path: SchemaPath<Draft>,
    options: ErrorOption & {
        items: Signal<readonly Item[]>;
        keys: (value: NoInfer<Draft | Item>) => readonly (string | number)[];
    } & (
        | { identity?: never; excludeId?: never }
        | { identity: (item: Item) => Id; excludeId: Signal<NoInfer<Id> | null> }
    ),
): void {
    validate(path, (ctx): ValidationError | null => {
        const draft = ctx.value();
        const items = options.items();
        let excludedIndex = -1;

        if (options.identity !== undefined) {
            const excludeId = options.excludeId();
            if (excludeId !== null) {
                let matchingIds = 0;
                for (let index = 0; index < items.length; index++) {
                    if (options.identity(items[index]) === excludeId) {
                        matchingIds++;
                        excludedIndex = matchingIds === 1 ? index : -1;
                    }
                }
            }
        }

        const firstOwnerByKey = new Map<string | number, number>();
        const candidateOwner = -1;
        for (const key of options.keys(draft)) {
            getFirstOwner(firstOwnerByKey, key, candidateOwner);
        }

        if (firstOwnerByKey.size === 0) {
            return null;
        }

        for (let index = 0; index < items.length; index++) {
            if (index === excludedIndex) {
                continue;
            }
            for (const key of options.keys(items[index])) {
                const firstOwner = getFirstOwner(firstOwnerByKey, key, index);
                if (firstOwner === candidateOwner) {
                    return {
                        kind: options.error?.kind ?? 'uniqueCandidate',
                        message: options.error?.message
                    };
                }
            }
        }

        return null;
    });
}