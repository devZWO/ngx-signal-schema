---
title: AI Agent Guide
description: Public API rules and checked integration examples for coding agents.
---

Use `@devzwo/ngx-signal-schema` with Angular 22 Signal Forms. Check the installed
package version and peer dependencies before implementing an integration.
Import library helpers from `@devzwo/ngx-signal-schema`; import `schema`, `form`
and `FormField` from `@angular/forms/signals`. Avoid internal or deep imports.

## Choose the right helper

- Combine schema fragments with `compose(base, ...extensions)`. Extensions receive
  the schema path. There is no `append` export.
- Use `applyIf(path, condition, thenSchema, elseSchema)` for two branches and
  `inactive` to hide and disable irrelevant fields. The template must respect `hidden()`.
- Use `requiredTrimmed` for mandatory text and `requiredDefined` for nullable
  selections where `false` or `0` is a valid choice.
- Use `unique` for arrays. Its default string comparison trims whitespace and
  ignores case. Choose `destination: 'items'`, `'container'` or `'both'`. For
  object rows with several comparable values, use `keys: item => [...]`; return
  `[item.code]` for one key. `keys` and `equalFn` are alternatives, and the
  selector owns normalization and empty-key filtering. The `keys` option has not
  been published yet; check that the installed version includes it before use.
- Use `uniqueCandidate` for an unsaved add or rename draft that must be checked
  against a separate reactive list. It reports a conflict on the draft field and
  never commits or mutates the list. Read `items` and the optional `excludeId`
  signal inside validation; pair `identity` with `excludeId`, and exclude only a
  row whose ID matches exactly once using strict equality. Normalization,
  required-field rules, and the eventual write remain application-owned. Check
  that the installed package release includes this helper; older releases can
  use an application-owned `validate()` rule. No minimum release is implied here.
- Keep nested form models stable. Use `OptionalBlock`, `mapToOptionalBlock` and
  `applyOptional` for optional objects instead of removing subtrees.
- Use Angular signals with `set()` and `update()` for model changes. Create
  `form()` in an injection context, such as a component field initializer.

## Complete integration

This example is compiled against the built package, including its Angular template.

<!-- recipe-check: ai-contact.ts -->
```ts
import { Component, signal } from '@angular/core';
import { FormField, form, schema } from '@angular/forms/signals';
import { compose, inactive, requiredTrimmed, valueEquals } from '@devzwo/ngx-signal-schema';

interface Contact {
  kind: 'private' | 'company';
  name: string;
  companyName: string;
}

const BaseSchema = schema<Contact>(path => {
  requiredTrimmed(path.name);
});

const ContactSchema = compose(BaseSchema, path => {
  requiredTrimmed(path.companyName);
  inactive(path.companyName, valueEquals(path.kind, 'private'));
});

@Component({
  selector: 'app-contact',
  imports: [FormField],
  template: `
    <input aria-label="Name" [formField]="contactForm.name" />
    <select aria-label="Contact type" [formField]="contactForm.kind">
      <option value="private">Private</option>
      <option value="company">Company</option>
    </select>
    @if (!contactForm.companyName().hidden()) {
      <input aria-label="Company name" [formField]="contactForm.companyName" />
    }
  `,
})
export class ContactComponent {
  readonly model = signal<Contact>({ kind: 'private', name: '', companyName: '' });
  readonly contactForm = form(this.model, ContactSchema);
}
```

For rows that expose several aliases, project them without flattening the form
array. Same-row repetitions are allowed; another row sharing a key is a conflict.
Import `unique` only from the public package entry point.

<!-- recipe-check: ai-unique-keys.ts -->
```ts
import {Component, signal} from '@angular/core';
import {form, schema} from '@angular/forms/signals';
import {unique} from '@devzwo/ngx-signal-schema';

interface Product {
  code: string;
  aliases: string[];
}

interface Inventory {
  products: Product[];
}

const InventorySchema = schema<Inventory>(path => {
  unique(path.products, {
    keys: product => product.aliases
      .map(alias => alias.trim().toLowerCase())
      .filter(alias => alias.length > 0),
    destination: 'both'
  });
});

@Component({
  selector: 'app-inventory-example',
  template: ''
})
export class InventoryExampleComponent {
  readonly model = signal<Inventory>({
    products: [
      {code: 'P-01', aliases: ['red', 'red']},
      {code: 'P-02', aliases: ['red', 'scarlet']}
    ]
  });
  readonly inventory = form(this.model, InventorySchema);
}
```

Before adopting this option, check the installed package: it is not present in the
currently published version. Older releases can use `equalFn` for pairwise item
comparison or compare a derived array only when losing row-to-field association
is acceptable. Use `keys` only after upgrading to a release that includes it.

## Check an unsaved candidate before saving

Use the public package entry point for `uniqueCandidate`. Keep the draft in its
own form model, and perform one explicit list update only after the form is valid.
The checked example includes a stable edit ID, accessible draft errors, and a
shared Add/Rename submit path.

<!-- recipe-check: ai-unique-candidate.ts -->
```ts
import {Component, signal} from '@angular/core';
import {FormField, form} from '@angular/forms/signals';
import {requiredTrimmed, uniqueCandidate} from '@devzwo/ngx-signal-schema';

interface Tag {
  id: number;
  name: string;
  aliases: string[];
}

interface TagDraft {
  name: string;
}

function normalizedKey(value: string): string {
  return value.trim().toLowerCase();
}

@Component({
  selector: 'app-tag-editor',
  imports: [FormField],
  template: `
    <ul>
      @for (tag of tags(); track tag.id) {
        <li>
          {{ tag.name }}
          <button type="button" (click)="beginRename(tag)">Rename {{ tag.name }}</button>
        </li>
      }
    </ul>
    <form (submit)="save($event)">
      <label for="tag-name">Draft name</label>
      <input
        id="tag-name"
        [formField]="tagForm.name"
        [attr.aria-describedby]="tagForm.name().errors().length ? 'tag-error' : null" />
      @if (tagForm.name().errors().find(error => error.kind === 'uniqueCandidate' || error.kind === 'required'); as error) {
        <p id="tag-error" role="alert">
          {{ error.message ?? (error.kind === 'required' ? 'Enter a name.' : 'This name is already in use.') }}
        </p>
      }
      <button type="submit">{{ editingId() === null ? 'Add' : 'Save rename' }}</button>
      <button type="button" (click)="cancel()">Cancel</button>
    </form>
  `,
})
export class TagEditorComponent {
  readonly tags = signal<Tag[]>([
    {id: 1, name: 'Blue', aliases: ['Azure']},
    {id: 2, name: 'Green', aliases: ['Emerald']},
  ]);
  readonly editingId = signal<number | null>(null);
  private readonly draft = signal<TagDraft>({name: ''});

  readonly tagForm = form(this.draft, path => {
    requiredTrimmed(path.name);
    uniqueCandidate(path.name, {
      items: this.tags,
      identity: tag => tag.id,
      excludeId: this.editingId,
      keys: value => (typeof value === 'string' ? [value] : [value.name, ...value.aliases])
        .map(normalizedKey)
        .filter(key => key.length > 0),
    });
  });

  beginRename(tag: Tag): void {
    this.editingId.set(tag.id);
    this.draft.set({name: tag.name});
  }

  save(event: Event): void {
    event.preventDefault();
    if (this.tagForm().invalid()) return;

    const name = this.tagForm.name().value();
    const id = this.editingId();
    const saved = this.tags();
    if (id === null) {
      const newId = Math.max(0, ...saved.map(tag => tag.id)) + 1;
      this.tags.update(tags => [...tags, {id: newId, name, aliases: []}]);
    } else {
      if (saved.filter(tag => tag.id === id).length !== 1) return;
      this.tags.update(tags => tags.map(tag => tag.id === id ? {...tag, name} : tag));
    }
    this.cancel();
  }

  cancel(): void {
    this.editingId.set(null);
    this.draft.set({name: ''});
  }
}
```

`uniqueCandidate` is opt-in and does not change `unique`. Check the installed
package before importing it; on releases that do not contain the helper, keep a
custom `validate()` rule in the application instead of relying on an internal
import or an assumed minimum version.

## Further examples

- [Getting started](/gettingstarted/)
- [Conditional contact form](/recipes/contact-form/)
- [Dynamic lists and uniqueness](/recipes/list-recipe/)
- [Draft uniqueness before saving](/recipes/unique-candidate/)
- [API reference](/api/readme/)

The npm package includes this guide at `ai/usage.md` and the getting started,
concept and recipe guides under `docs/`. The website exposes `/ngx-signal-schema/llms.txt`
and Markdown versions of its pages (replace `.mdx` with `.md` in the source path).

## Working on this repository

Use Node.js 24 and `npm ci`. Run `npm run recipes:check` after changing examples,
`npm run package:check` to validate bundled documentation and Markdown endpoints,
and `npm run release:check` for lint, tests, the Pages build and package validation.
