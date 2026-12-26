import {computed, signal} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {form, schema} from '@angular/forms/signals';
import {describe, expect, it, vi} from 'vitest';
import {requiredTrimmed} from './required-trimmed';
import {uniqueCandidate} from '../../public-api';

describe('uniqueCandidate validator', () => {
    interface Entry {
        id: number;
        aliases: string[];
    }

    function normalize(value: string): string {
        return value.trim().toLowerCase();
    }

    it('reports one normalized alias conflict on the draft without changing stored entries', () => {
        const entries: Entry[] = [{id: 1, aliases: ['blue', 'azure']}];
        const stored = signal(entries);
        const draft = signal(' Blue ');
        const draftSchema = schema<string>((path) => {
            uniqueCandidate(path, {
                items: stored,
                keys: value => typeof value === 'string'
                    ? [normalize(value)]
                    : value.aliases.map(normalize)
            });
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toHaveLength(1);
        expect(draftForm().errors()[0]).toMatchObject({kind: 'uniqueCandidate'});
        expect(draftForm().errorSummary()).toHaveLength(1);
        expect(stored()).toBe(entries);
        expect(stored()[0]).toBe(entries[0]);
        expect(draft()).toBe(' Blue ');

        draft.set(' Azure ');
        expect(draftForm().errors()).toHaveLength(1);
        draft.set(' Green ');
        expect(draftForm().errors()).toEqual([]);
    });

    it('allows an unchanged rename only when its ID uniquely identifies the stored row', () => {
        const stored = signal<Entry[]>([
            {id: 0, aliases: ['blue']},
            {id: 2, aliases: ['red']}
        ]);
        const excludeId = signal<number | null>(0);
        const draft = signal('Blue');
        const draftSchema = schema<string>((path) => {
            uniqueCandidate(path, {
                items: stored,
                identity: entry => entry.id,
                excludeId,
                keys: value => typeof value === 'string'
                    ? [normalize(value)]
                    : value.aliases.map(normalize)
            });
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toEqual([]);
        excludeId.set(null);
        expect(draftForm().errors()).toHaveLength(1);
        excludeId.set(999);
        expect(draftForm().errors()).toHaveLength(1);
        excludeId.set(0);
        expect(draftForm().errors()).toEqual([]);
    });

    it('does not exclude any row when the requested ID is ambiguous', () => {
        const stored = signal<Entry[]>([
            {id: 0, aliases: ['blue']},
            {id: 0, aliases: ['red']}
        ]);
        const excludeId = signal<number | null>(0);
        const draft = signal('blue');
        const draftSchema = schema<string>((path) => {
            uniqueCandidate(path, {
                items: stored,
                identity: entry => entry.id,
                excludeId,
                keys: value => typeof value === 'string' ? [normalize(value)] : value.aliases.map(normalize)
            });
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toHaveLength(1);
    });

    it('compares string and numeric IDs without coercion', () => {
        interface StoredEntry { id: string | number; name: string; }
        const stored = signal<readonly StoredEntry[]>([{id: 0, name: 'Blue'}]);
        const excludeId = signal<string | number | null>('0');
        const draft = signal('blue');
        const draftSchema = schema<string>((path) => {
            uniqueCandidate(path, {
                items: stored,
                identity: item => item.id,
                excludeId,
                keys: value => [normalize(typeof value === 'string' ? value : value.name)]
            });
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toHaveLength(1);
        excludeId.set(0);
        expect(draftForm().errors()).toEqual([]);
    });

    it('reacts to stored list replacement, insertion, reordering, and removal with an unchanged draft', () => {
        const stored = signal<readonly string[]>(['red', 'green']);
        const draft = signal('blue');
        const draftSchema = schema<string>((path) => {
            uniqueCandidate(path, {
                items: stored,
                keys: value => [normalize(value)]
            });
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toEqual([]);
        stored.set(['blue', 'red']);
        expect(draftForm().errors()).toHaveLength(1);
        stored.set(['red', 'blue', 'green']);
        expect(draftForm().errors()).toHaveLength(1);
        stored.set(['green', 'blue']);
        expect(draftForm().errors()).toHaveLength(1);
        stored.set(['green', 'red']);
        expect(draftForm().errors()).toEqual([]);
        expect(draft()).toBe('blue');
    });

    it('uses SameValueZero for keys without coercing numbers to strings', () => {
        const stored = signal<readonly (number | string)[]>([0]);
        const draft = signal<number>(-0);
        const draftSchema = schema<number>((path) => {
            uniqueCandidate(path, {items: stored, keys: value => [value]});
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toHaveLength(1);
        stored.set(['0']);
        expect(draftForm().errors()).toEqual([]);
        stored.set([NaN]);
        draft.set(NaN);
        expect(draftForm().errors()).toHaveLength(1);
    });

    it('allows repeated selector keys within the draft and a stored row', () => {
        const stored = signal<readonly (readonly string[])[]>([['blue', 'blue']]);
        const draft = signal<readonly string[]>(['red', 'red']);
        const draftSchema = schema<readonly string[]>((path) => {
            uniqueCandidate(path, {items: stored, keys: value => value});
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toEqual([]);
        stored.set([['red', 'red']]);
        expect(draftForm().errors()).toHaveLength(1);
        expect(draftForm().errorSummary()).toHaveLength(1);
    });

    it('ignores unrelated stored-list conflicts and reports a later matching key', () => {
        const stored = signal<Entry[]>([
            {id: 1, aliases: ['shared']},
            {id: 2, aliases: ['shared']}
        ]);
        const draft = signal('blue');
        const draftSchema = schema<string>((path) => {
            uniqueCandidate(path, {
                items: stored,
                keys: value => typeof value === 'string' ? [normalize(value)] : value.aliases.map(normalize)
            });
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toEqual([]);
        stored.set([...stored(), {id: 3, aliases: ['blue']}]);
        expect(draftForm().errors()).toHaveLength(1);
    });

    it('uses a computed readonly projection for text drafts without an identity', () => {
        const stored = signal<readonly Entry[]>([
            {id: 1, aliases: ['Blue']},
            {id: 2, aliases: ['Red']}
        ]);
        const projectedNames = computed(() => stored().map(entry => entry.aliases[0]));
        const draft = signal(' green ');
        const draftSchema = schema<string>((path) => {
            uniqueCandidate(path, {
                items: projectedNames,
                keys: value => [normalize(value)]
            });
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toEqual([]);
        stored.set([...stored(), {id: 3, aliases: ['Green']}]);
        expect(draftForm().errors()).toHaveLength(1);
        stored.set(stored().filter(entry => entry.id !== 3));
        expect(draftForm().errors()).toEqual([]);
        draft.set(' BLUE ');
        expect(draftForm().errors()).toHaveLength(1);
        expect(stored()[0]).toEqual({id: 1, aliases: ['Blue']});
    });

    it('supports a structured draft without an ID and a numeric identity of zero', () => {
        interface Draft { name: string; }
        interface StoredEntry { id: number; name: string; }
        const stored = signal<readonly StoredEntry[]>([{id: 0, name: 'Blue'}]);
        const excludeId = signal<number | null>(0);
        const draft = signal<Draft>({name: ' blue '});
        const draftSchema = schema<Draft>((path) => {
            uniqueCandidate(path, {
                items: stored,
                identity: item => item.id,
                excludeId,
                keys: value => [normalize(value.name)]
            });
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toEqual([]);
        excludeId.set(null);
        expect(draftForm().errors()).toHaveLength(1);
    });

    it('reports a configurable error and leaves required validation independent', () => {
        const stored = signal<readonly string[]>(['blue']);
        const draft = signal('blue');
        const draftSchema = schema<string>((path) => {
            uniqueCandidate(path, {
                items: stored,
                keys: value => [normalize(value)],
                error: {kind: 'taken', message: 'Already reserved'}
            });
            requiredTrimmed(path);
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toEqual([
            expect.objectContaining({kind: 'taken', message: 'Already reserved'})
        ]);
        draft.set('   ');
        expect(draftForm().errors().map(error => error.kind)).toContain('required');
        expect(draftForm().errors().map(error => error.kind)).not.toContain('taken');
    });

    it('does not scan stored keys when the draft selects no keys', () => {
        const stored = signal<readonly string[]>(['blue']);
        const selector = vi.fn((value: string) => value === '' ? [] : [normalize(value)]);
        const draft = signal('');
        const draftSchema = schema<string>((path) => {
            uniqueCandidate(path, {items: stored, keys: selector});
        });
        const draftForm = TestBed.runInInjectionContext(() => form(draft, draftSchema));

        expect(draftForm().errors()).toEqual([]);
        expect(selector).toHaveBeenCalledTimes(1);
        expect(selector).toHaveBeenCalledWith('');
    });

    it('infers selector types and rejects invalid key and ID types through the public API', () => {
        const stored = signal<Entry[]>([{id: 1, aliases: ['blue']}]);
        const excludeId = signal<number | null>(null);
        const invalidExcludeId = signal<string | null>(null);
        const typedSchema = schema<string>((path) => {
            uniqueCandidate(path, {
                items: stored,
                identity: entry => entry.id,
                excludeId,
                keys: value => typeof value === 'string' ? [value.trim()] : value.aliases
            });

            // @ts-expect-error keys must be strings or numbers
            uniqueCandidate(path, {items: stored, keys: () => [true]});

            uniqueCandidate(path, {
                items: stored,
                identity: entry => entry.id,
                // @ts-expect-error excludeId must use the identity's numeric type
                excludeId: invalidExcludeId,
                keys: value => typeof value === 'string' ? [value] : value.aliases
            });
        });

        expect(typedSchema).toBeDefined();
    });
});