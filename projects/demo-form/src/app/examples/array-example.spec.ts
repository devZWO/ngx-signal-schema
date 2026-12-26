import {ComponentFixture, TestBed} from '@angular/core/testing';
import {beforeEach, describe, expect, it, vi} from 'vitest';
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

    async function submitDraftWithEnter(): Promise<void> {
        const draftInput = input('#candidate-draft');
        draftInput.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true, cancelable: true}));
        const editor = (fixture.nativeElement as HTMLElement).querySelector<HTMLFormElement>('#candidate-editor');
        expect(editor).toBeTruthy();
        editor?.requestSubmit();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
    }

    async function clickButton(selector: string): Promise<void> {
        const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(selector);
        expect(button).toBeTruthy();
        button?.click();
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

    it('explains candidate checks and associates conflict errors with the draft field', async () => {
        const root = fixture.nativeElement as HTMLElement;
        expect(root.textContent).toContain('without changing the list');
        expect(root.textContent).toContain('a collision with another row or alias still blocks submission');

        await setInputValue('#candidate-draft', 'Azure');
        const draft = input('#candidate-draft');
        expect(draft.getAttribute('aria-invalid')).toBe('true');
        expect(draft.getAttribute('aria-describedby')).toBe('candidate-draft-error');
        expect(root.querySelector('#candidate-draft-error')?.getAttribute('role')).toBe('alert');
        expect(root.querySelector('#candidate-draft-error')?.textContent).toContain('already in use');
    });

    it('blocks duplicate Enter submission and adds one valid draft exactly once', async () => {
        const root = fixture.nativeElement as HTMLElement;
        const component = fixture.componentInstance;
        // @ts-expect-error - inspect the protected saved-entry signal for write counts
        const updateSpy = vi.spyOn(component.candidateEntries, 'update');

        await setInputValue('#candidate-draft', 'Azure');
        await submitDraftWithEnter();
        expect(root.querySelectorAll('#candidate-list [data-entry-id]')).toHaveLength(3);
        expect(input('#candidate-draft').value).toBe('Azure');
        expect(updateSpy).not.toHaveBeenCalled();

        await setInputValue('#candidate-draft', 'Violet');
        await submitDraftWithEnter();
        expect(root.querySelectorAll('#candidate-list [data-entry-id]')).toHaveLength(4);
        expect(root.querySelector('#candidate-list')?.textContent).toContain('Violet');
        expect(updateSpy).toHaveBeenCalledTimes(1);

        await submitDraftWithEnter();
        expect(root.querySelectorAll('#candidate-list [data-entry-id]')).toHaveLength(4);
        expect(updateSpy).toHaveBeenCalledTimes(1);
        expect(root.querySelector('#candidate-draft-error')?.textContent).toContain('Enter a name');
    });

    it('excludes the selected row for an unchanged rename but blocks another row alias', async () => {
        const root = fixture.nativeElement as HTMLElement;
        const component = fixture.componentInstance;
        // @ts-expect-error - inspect the protected saved-entry signal for write counts
        const updateSpy = vi.spyOn(component.candidateEntries, 'update');

        await clickButton('button[aria-label="Rename Blue"]');
        expect(input('#candidate-draft').value).toBe('Blue');
        expect(input('#candidate-draft').getAttribute('aria-invalid')).toBeNull();

        await setInputValue('#candidate-draft', 'Emerald');
        expect(input('#candidate-draft').getAttribute('aria-invalid')).toBe('true');
        await submitDraftWithEnter();
        expect(updateSpy).not.toHaveBeenCalled();
        expect(root.querySelector('#candidate-list')?.textContent).toContain('Blue');

        await setInputValue('#candidate-draft', 'Blue');
        expect(input('#candidate-draft').getAttribute('aria-invalid')).toBeNull();
        await submitDraftWithEnter();
        expect(updateSpy).toHaveBeenCalledTimes(1);
        expect(root.querySelectorAll('#candidate-list [data-entry-id]')).toHaveLength(3);
    });

    it('renames the selected stable ID with one saved-list update', async () => {
        const root = fixture.nativeElement as HTMLElement;
        const component = fixture.componentInstance;
        // @ts-expect-error - inspect the protected saved-entry signal for write counts
        const updateSpy = vi.spyOn(component.candidateEntries, 'update');

        await clickButton('button[aria-label="Rename Green"]');
        await setInputValue('#candidate-draft', 'Cyan');
        await submitDraftWithEnter();

        expect(root.querySelector('#candidate-list')?.textContent).toContain('Cyan');
        expect(root.querySelector('#candidate-list')?.textContent).toContain('Emerald');
        expect(root.querySelector('#candidate-list')?.textContent).not.toContain('Green');
        expect(updateSpy).toHaveBeenCalledTimes(1);
    });

    it('does not save a rename when its stable target ID is no longer present', async () => {
        const root = fixture.nativeElement as HTMLElement;
        const component = fixture.componentInstance;
        // @ts-expect-error - simulate a stale protected edit ID
        component.editingCandidateId.set(999);
        // @ts-expect-error - inspect the protected saved-entry signal for write counts
        const updateSpy = vi.spyOn(component.candidateEntries, 'update');

        await setInputValue('#candidate-draft', 'Violet');
        await submitDraftWithEnter();

        expect(root.querySelectorAll('#candidate-list [data-entry-id]')).toHaveLength(3);
        expect(root.querySelector('#candidate-list')?.textContent).not.toContain('Violet');
        expect(input('#candidate-draft').value).toBe('Violet');
        expect(updateSpy).not.toHaveBeenCalled();
    });

    it('cancels without saving and resets the saved examples and editor', async () => {
        const root = fixture.nativeElement as HTMLElement;
        await setInputValue('#candidate-draft', 'Violet');
        await submitDraftWithEnter();
        expect(root.querySelectorAll('#candidate-list [data-entry-id]')).toHaveLength(4);

        await clickButton('button[aria-label="Rename Blue"]');
        await setInputValue('#candidate-draft', 'Temporary');
        await clickButton('#cancel-candidate');
        expect(root.querySelectorAll('#candidate-list [data-entry-id]')).toHaveLength(4);
        expect(root.querySelector('#candidate-list')?.textContent).toContain('Blue');
        expect(input('#candidate-draft').value).toBe('');

        await clickButton('button[aria-label="Rename Green"]');
        await setInputValue('#candidate-draft', 'Still temporary');
        await clickButton('#reset-candidates');
        expect(root.querySelectorAll('#candidate-list [data-entry-id]')).toHaveLength(3);
        expect(root.querySelector('#candidate-list')?.textContent).toContain('Blue');
        expect(root.querySelector('#candidate-list')?.textContent).not.toContain('Violet');
        expect(input('#candidate-draft').value).toBe('');
        expect(root.querySelector('#submit-candidate')?.textContent).toContain('Add entry');
    });
});