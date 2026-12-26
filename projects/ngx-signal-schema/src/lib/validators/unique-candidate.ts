import {Signal} from '@angular/core';
import {SchemaPath, validate, ValidationError} from '@angular/forms/signals';
import {ErrorOption} from './error-options';
import {getFirstOwner} from './key-owner';

/**
 * Checks whether a draft's selected keys conflict with any stored item.
 * The draft is validated without adding it to the stored collection.
 *
 * Keys, normalization, and filtering empty keys are controlled by `keys`.
 * Keys use `Map`'s SameValueZero semantics: `NaN` matches `NaN`, `-0` matches `0`,
 * and numeric `0` differs from string `'0'`. A stored item is excluded only when
 * `excludeId` identifies exactly one item using strict equality.
 *
 * @typeParam Draft - The value of the field being validated.
 * @typeParam Item - The type of a stored item.
 * @typeParam Id - The stored item's identity type.
 *
 * @param path - The schema path for the draft field that receives a conflict error.
 * @param options - Stored items, a shared key selector, and optional identity exclusion.
 *
 * `items` is a signal containing the current readonly stored items. `keys` selects
 * zero or more string or number keys from the draft or an item. Provide `identity`
 * and `excludeId` together to exclude one uniquely identified stored item;
 * `excludeId: null` excludes nothing. `error` customizes the conflict kind and
 * message; by default the error is `{ kind: 'uniqueCandidate' }`.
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