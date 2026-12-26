import {Component, signal} from '@angular/core';
import {applyWhen, disabled, form, FormField, hidden, readonly, schema} from '@angular/forms/signals';
import {unique, ValidationDestination} from '@devzwo/ngx-signal-schema';
import {ChipListField} from '../../shared/components/chip-list-field';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatRadioModule} from '@angular/material/radio';
import {MonoFont} from './required-limitations-example/mono-font/mono-font';

export interface ArrayFormModel {
    mySuperHeroSkills: string[];
}

interface CatalogEntry {
    id: number;
    code: string;
    aliases: string;
}

interface CatalogFormModel {
    entries: CatalogEntry[];
}


@Component({
    selector: 'app-array-example',
    imports: [
        ChipListField,
        FormField,
        MatCheckboxModule,
        MatRadioModule,
        MonoFont
    ],
    template: `
        <section class="flex flex-col gap-6">
            <h1 class="text-3xl font-bold text-cyan-700">Array Validation (unique item)</h1>

            <p class="text-gray-700">
                This example demonstrates array validation, specifically how to ensure that items in a list are unique.
                It shows how to direct validation errors to the array itself, its individual items, or both, and how to dynamically control the state of the array (<mono>hidden</mono>, <mono>readonly</mono>, <mono>disabled</mono>).
            </p>

            <div class="flex flex-col gap-4 p-4 border rounded-lg bg-gray-50 shadow-sm">
                <h2 class="text-lg font-semibold text-cyan-800">Validation Configuration</h2>

                <mat-checkbox
                    [checked]="isValidationEnabled()"
                    (change)="isValidationEnabled.set($event.checked)"
                    color="primary">
                    Enable Unique Validation
                </mat-checkbox>

                <div class="flex flex-col gap-2">
                    <h3 class="text-sm font-medium text-gray-700">Field Enable State:</h3>
                    <mat-radio-group
                        [value]="enableState()"
                        (change)="enableState.set($event.value)"
                        class="flex flex-wrap gap-4">
                        <mat-radio-button value="">Read/Write</mat-radio-button>
                        <mat-radio-button value="readonly">readonly</mat-radio-button>
                        <mat-radio-button value="hidden">hidden</mat-radio-button>
                        <mat-radio-button value="disabled">disabled</mat-radio-button>
                    </mat-radio-group>
                    <p class="text-xs text-gray-500 italic">
                        @if (enableState() === 'readonly') {
                            Sets the Array to 'readonly'.
                        } @else if (enableState() === 'hidden') {
                            Sets the Array to 'hidden'.
                        } @else if (enableState() === 'disabled') {
                            Sets the Array to 'disabled'.
                        } @else {
                            Enables the Array
                        }
                    </p>
                </div>

                <div class="flex flex-col gap-2">
                    <h3 class="text-sm font-medium text-gray-700">Error Destination (uniqueness):</h3>
                    <mat-radio-group
                        [value]="validationDestination()"
                        (change)="validationDestination.set($event.value)"
                        class="flex flex-wrap gap-4">
                        <mat-radio-button value="items">Leaf (Items)</mat-radio-button>
                        <mat-radio-button value="container">Node (Array)</mat-radio-button>
                        <mat-radio-button value="both">Both</mat-radio-button>
                    </mat-radio-group>
                    <p class="text-xs text-gray-500 italic">
                        @if (validationDestination() === 'items') {
                            Errors are attached to each duplicate item.
                        } @else if (validationDestination() === 'container') {
                            A single error is attached to the array itself.
                        } @else {
                            Errors are attached to both the array and duplicate items.
                        }
                    </p>
                </div>
            </div>

            <section class="flex flex-col gap-4 rounded-lg border p-4" aria-labelledby="catalog-heading">
                <div>
                    <h2 id="catalog-heading" class="text-xl font-semibold text-cyan-800">Catalog key comparison</h2>
                    <p class="text-gray-700">
                        Edit each row's code and comma-separated aliases, then choose which key set to compare.
                        Switching modes keeps all edited values.
                    </p>
                </div>

                <ul class="list-disc pl-6 text-sm text-gray-700">
                    <li>Repeating an alias within one row is allowed, so the first row may contain “red, red”.</li>
                    <li>Different rows conflict when they share any selected key.</li>
                    <li>The middle row bridges “red” and “blue”; remove it or edit a key to resolve both overlaps.</li>
                    <li>Alias mode trims, lowercases, and ignores empty comma-separated parts; code mode compares one code per row.</li>
                </ul>

                <fieldset class="flex flex-wrap gap-4">
                    <legend class="font-medium">Compare keys</legend>
                    <label class="flex items-center gap-2">
                        <input
                            type="radio"
                            name="catalog-mode"
                            value="aliases"
                            [checked]="catalogKeyMode() === 'aliases'"
                            (change)="catalogKeyMode.set('aliases')" />
                        Aliases
                    </label>
                    <label class="flex items-center gap-2">
                        <input
                            type="radio"
                            name="catalog-mode"
                            value="code"
                            [checked]="catalogKeyMode() === 'code'"
                            (change)="catalogKeyMode.set('code')" />
                        Code
                    </label>
                </fieldset>

                @if (catalogForm.entries().errors().find(error => error.kind === 'catalog-key-conflict'); as error) {
                    <p id="catalog-list-error" class="text-sm font-medium text-red-700" role="alert">
                        {{ error.message }}
                    </p>
                }

                <div class="flex flex-col gap-3">
                    @for (entryField of catalogForm.entries; track $index) {
                        @let rowId = entryField().value().id;
                        <fieldset class="grid gap-3 rounded border border-gray-300 p-3 md:grid-cols-[1fr_2fr_auto]">
                            <legend class="px-1 font-medium">Catalog row {{ $index + 1 }}</legend>
                            <div class="flex flex-col gap-1">
                                <label [for]="catalogCodeId(rowId)">Code</label>
                                <input
                                    [id]="catalogCodeId(rowId)"
                                    [formField]="entryField.code"
                                    [attr.aria-describedby]="entryField().errors().some(error => error.kind === 'catalog-key-conflict') ? catalogRowErrorId(rowId) : null"
                                    class="rounded border border-gray-400 px-2 py-1" />
                            </div>
                            <div class="flex flex-col gap-1">
                                <label [for]="catalogAliasesId(rowId)">Aliases (comma-separated)</label>
                                <input
                                    [id]="catalogAliasesId(rowId)"
                                    [formField]="entryField.aliases"
                                    [attr.aria-describedby]="entryField().errors().some(error => error.kind === 'catalog-key-conflict') ? catalogRowErrorId(rowId) : null"
                                    class="rounded border border-gray-400 px-2 py-1" />
                            </div>
                            <button
                                type="button"
                                class="self-end rounded border border-gray-500 px-3 py-1"
                                [attr.aria-label]="'Remove catalog row ' + ($index + 1)"
                                (click)="removeCatalogEntry($index)">
                                Remove row
                            </button>
                            @if (entryField().errors().find(error => error.kind === 'catalog-key-conflict'); as rowError) {
                                <p [id]="catalogRowErrorId(rowId)" class="text-sm text-red-700 md:col-span-3" role="alert">
                                    {{ rowError.message }}
                                </p>
                            }
                        </fieldset>
                    }
                </div>

                <div class="flex flex-wrap gap-2">
                    <button id="reset-catalog" type="button" class="rounded bg-cyan-700 px-3 py-2 text-white" (click)="resetCatalog()">
                        Reset catalog example
                    </button>
                </div>
            </section>

            <app-chip-list-field [fieldTree]="form.mySuperHeroSkills" [suggestions]="suggestions" label="Super Hero Skills" inputPlaceholder="Drink 20 Coffee"/>

        </section>
    `,
})
export class ArrayExample {

    protected readonly isValidationEnabled = signal(true);
    protected readonly enableState = signal<'' | 'readonly' | 'hidden' | 'disabled'>('');
    protected readonly validationDestination = signal<ValidationDestination>('items');
    protected readonly catalogKeyMode = signal<'aliases' | 'code'>('aliases');

    private createCatalogEntries(): CatalogEntry[] {
        return [
            {id: 1, code: 'A-01', aliases: 'red, red'},
            {id: 2, code: 'B-02', aliases: 'red, blue'},
            {id: 3, code: 'C-03', aliases: 'blue'}
        ];
    }

    private readonly catalogModel = signal<CatalogFormModel>({entries: this.createCatalogEntries()});

    protected readonly catalogForm = form(this.catalogModel, (path) => {
        applyWhen(path.entries, () => this.catalogKeyMode() === 'aliases', (entryPath) => {
            unique(entryPath, {
                keys: entry => this.aliasKeys(entry.aliases),
                error: {kind: 'catalog-key-conflict', message: 'These aliases are shared with another row.'},
                destination: 'both'
            });
        });
        applyWhen(path.entries, () => this.catalogKeyMode() === 'code', (entryPath) => {
            unique(entryPath, {
                keys: entry => [entry.code],
                error: {kind: 'catalog-key-conflict', message: 'This code is shared with another row.'},
                destination: 'both'
            });
        });
    });

    private readonly contactModel: ArrayFormModel = {
        mySuperHeroSkills: []
    };

    protected readonly suggestions = [
        "Drink 20 Coffee each day",
        "Resist to drink Coffee",
        "Fix Bugs before they emerge",
        "Exit Vim on the first try",
        "Resolve merge conflicts by sheer willpower",
        "Deploy to production on Friday at 4:59 PM",
        "Write code that works on the first run",
        "Explain the difference between null and undefined to a cat",
        "Refactor an entire legacy codebase in one lunch break",
        "Locate the missing semicolon in a 1000-line file without an IDE"
    ]

    private readonly appSchema = schema<ArrayFormModel>((path) => {
        applyWhen(path.mySuperHeroSkills, () => this.isValidationEnabled(), (p) => {
            unique(p, {
                error: {message: 'Superhero skills must be unique'},
                destination: () => this.validationDestination()
            });
        });
        hidden(path.mySuperHeroSkills, {when: () => this.enableState() === 'hidden'})
        readonly(path.mySuperHeroSkills, {when: () => this.enableState() === 'readonly'})
        disabled(path.mySuperHeroSkills, {when: () => this.enableState() === 'disabled'})
    });

    /**
     * Initialization of the form with initial values and schema.
     */
    protected readonly form = form(signal<ArrayFormModel>(this.contactModel), this.appSchema);

    protected catalogCodeId(id: number): string {
        return `catalog-code-${id}`;
    }

    protected catalogAliasesId(id: number): string {
        return `catalog-aliases-${id}`;
    }

    protected catalogRowErrorId(id: number): string {
        return `catalog-row-error-${id}`;
    }

    private aliasKeys(aliases: string): string[] {
        return aliases.split(',').map(alias => alias.trim().toLowerCase()).filter(alias => alias.length > 0);
    }

    protected removeCatalogEntry(index: number): void {
        this.catalogModel.update(model => ({
            entries: model.entries.filter((_, entryIndex) => entryIndex !== index)
        }));
    }

    protected resetCatalog(): void {
        this.catalogKeyMode.set('aliases');
        this.catalogModel.set({entries: this.createCatalogEntries()});
    }
}
