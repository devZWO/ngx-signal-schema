import {ComponentFixture, TestBed} from '@angular/core/testing';
import {beforeEach, describe, expect, it} from 'vitest';
import {ArrayExample} from './array-example';

describe('ArrayExample catalog', () => {
    let fixture: ComponentFixture<ArrayExample>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ArrayExample]
        }).compileComponents();

        fixture = TestBed.createComponent(ArrayExample);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
    });

    function input(selector: string): HTMLInputElement {
        const element = fixture.nativeElement.querySelector(selector);
        expect(element).toBeInstanceOf(HTMLInputElement);
        return element as HTMLInputElement;
    }

    async function setInputValue(selector: string, value: string): Promise<void> {
        const element = input(selector);
        element.value = value;
        element.dispatchEvent(new Event('input', {bubbles: true}));
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
    }

    function selectMode(mode: 'aliases' | 'code'): void {
        input(`input[name="catalog-mode"][value="${mode}"]`).click();
        fixture.detectChanges();
    }

    it('explains row collisions, associates row errors with inputs, and clears both overlaps when the bridge row is removed', () => {
        const root = fixture.nativeElement as HTMLElement;
        expect(root.textContent).toContain('Repeating an alias within one row is allowed');
        expect(root.textContent).toContain('The middle row bridges “red” and “blue”');
        expect(root.querySelector('#catalog-list-error')?.textContent).toContain('These aliases are shared');

        for (const rowId of [1, 2, 3]) {
            const errorId = `catalog-row-error-${rowId}`;
            expect(root.querySelector(`#${errorId}`)?.getAttribute('role')).toBe('alert');
            for (const field of ['code', 'aliases']) {
                const fieldInput = input(`#catalog-${field}-${rowId}`);
                expect(fieldInput.getAttribute('aria-describedby')).toBe(errorId);
                expect(root.querySelector(`#${fieldInput.getAttribute('aria-describedby')}`)).toBeTruthy();
            }
        }

        const removeBridgeRow = root.querySelector<HTMLButtonElement>('button[aria-label="Remove catalog row 2"]');
        expect(removeBridgeRow).toBeTruthy();
        removeBridgeRow?.click();
        fixture.detectChanges();

        expect(root.querySelectorAll('fieldset.grid')).toHaveLength(2);
        expect(root.querySelector('#catalog-list-error')).toBeNull();
        expect(root.querySelector('#catalog-row-error-1')).toBeNull();
        expect(root.querySelector('#catalog-row-error-3')).toBeNull();
        expect(input('#catalog-aliases-1').value).toBe('red, red');
        expect(input('#catalog-aliases-3').value).toBe('blue');
    });

    it('edits aliases and codes, switches modes without losing values, and removes stale errors', async () => {
        const root = fixture.nativeElement as HTMLElement;
        await setInputValue('#catalog-aliases-2', 'green');
        expect(root.querySelector('#catalog-list-error')).toBeNull();
        expect(root.querySelector('#catalog-row-error-1')).toBeNull();

        selectMode('code');
        expect(input('input[name="catalog-mode"][value="code"]').checked).toBe(true);
        expect(input('#catalog-aliases-2').value).toBe('green');
        expect(input('#catalog-code-2').value).toBe('B-02');
        expect(root.querySelector('#catalog-list-error')).toBeNull();

        await setInputValue('#catalog-code-2', 'A-01');
        expect(root.querySelector('#catalog-list-error')?.textContent).toContain('This code is shared');
        expect(root.querySelector('#catalog-row-error-1')).toBeTruthy();
        expect(root.querySelector('#catalog-row-error-2')).toBeTruthy();

        await setInputValue('#catalog-code-2', 'B-02');
        expect(root.querySelector('#catalog-list-error')).toBeNull();
        expect(root.querySelector('#catalog-row-error-1')).toBeNull();

        selectMode('aliases');
        expect(input('#catalog-aliases-2').value).toBe('green');
        expect(root.querySelector('#catalog-list-error')).toBeNull();
    });

    it('resets the catalog mode and sample values without resetting the chip list', () => {
        // @ts-expect-error - testing protected form state
        fixture.componentInstance.form.mySuperHeroSkills().value.set(['Keep this chip']);
        input('#catalog-code-1').value = 'edited';
        input('#catalog-code-1').dispatchEvent(new Event('input', {bubbles: true}));
        selectMode('code');

        const root = fixture.nativeElement as HTMLElement;
        const resetCatalogButton = root.querySelector<HTMLButtonElement>('#reset-catalog');
        expect(resetCatalogButton).toBeTruthy();
        resetCatalogButton?.click();
        fixture.detectChanges();

        expect(input('input[name="catalog-mode"][value="aliases"]').checked).toBe(true);
        expect(input('#catalog-code-1').value).toBe('A-01');
        expect(input('#catalog-aliases-1').value).toBe('red, red');
        expect(fixture.nativeElement.querySelector('#catalog-list-error')).toBeTruthy();
        // @ts-expect-error - testing protected form state
        expect(fixture.componentInstance.form.mySuperHeroSkills().value()).toEqual(['Keep this chip']);
    });

    it('keeps the existing chip validation configuration interactive', async () => {
        const root = fixture.nativeElement as HTMLElement;
        const component = fixture.componentInstance;
        // @ts-expect-error - testing protected form state
        component.form.mySuperHeroSkills().value.set(['Duplicate', 'Duplicate']);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        const duplicateCount = () => {
            // @ts-expect-error - testing protected form state
            return component.form().errorSummary().filter(error => error.message === 'Superhero skills must be unique').length;
        };
        const clickControl = async (selector: string) => {
            const control = root.querySelector<HTMLElement>(selector);
            expect(control).toBeTruthy();
            control?.click();
            fixture.detectChanges();
            await fixture.whenStable();
            fixture.detectChanges();
        };

        expect(duplicateCount()).toBe(2);
        expect(root.textContent).toContain('Errors are attached to each duplicate item.');

        await clickControl('mat-radio-button[value="container"] input');
        expect(duplicateCount()).toBe(1);
        expect(root.textContent).toContain('A single error is attached to the array itself.');

        await clickControl('mat-radio-button[value="both"] input');
        expect(duplicateCount()).toBe(3);
        expect(root.textContent).toContain('Errors are attached to both the array and duplicate items.');

        await clickControl('mat-checkbox input');
        expect(duplicateCount()).toBe(0);
        await clickControl('mat-checkbox input');
        expect(duplicateCount()).toBe(3);

        await clickControl('mat-radio-button[value="readonly"] input');
        expect(root.textContent).toContain("Sets the Array to 'readonly'.");
        await clickControl('mat-radio-button[value="hidden"] input');
        expect(root.textContent).toContain("Sets the Array to 'hidden'.");
        expect(root.querySelector('app-chip-list-field mat-form-field')).toBeNull();
        await clickControl('mat-radio-button[value="disabled"] input');
        expect(root.textContent).toContain("Sets the Array to 'disabled'.");
        await clickControl('mat-radio-button[value=""] input');
        expect(root.textContent).toContain('Enables the Array');
    });
});