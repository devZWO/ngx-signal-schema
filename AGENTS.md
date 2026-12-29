# Agent Guidelines for ngx-signal-schema

This document outlines the guidelines and best practices for AI agents working in this repository.

## Commit Messages

- **Conventional Commits**: All commit messages must follow the [Conventional Commits](https://www.conventionalcommits.org/) specification.
- Use structured types such as:
    - `feat:` for new features or capabilities
    - `fix:` for bug fixes
    - `docs:` for documentation updates
    - `refactor:` for code changes that neither fix a bug nor add a feature
    - `test:` for adding or updating tests
    - `chore:` for build tasks, dependencies, and configuration changes
- Keep commit descriptions concise, clear, and imperative.

## TypeScript Best Practices

- Use strict type checking.
- Prefer type inference when the type is obvious.
- Avoid the `any` type; use `unknown` when the type is uncertain.

## Angular Best Practices

- Always use standalone components over NgModules (default in Angular v22+; do NOT set `standalone: true` explicitly in decorators).
- Use signals for state management (`signal()`, `computed()`).
- Do NOT use `mutate` on signals; use `update` or `set`.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` in `@Component` decorators (it is the default).
- Do NOT use `@HostBinding` or `@HostListener` decorators; use the `host` property on decorators instead.
- Use `input()` and `output()` functions instead of property decorators.
- Use the `inject()` function instead of constructor injection.
- Use native control flow (`@if`, `@for`, `@switch`) instead of structural directives (`*ngIf`, `*ngFor`).
- Do NOT use `ngClass` or `ngStyle`; use native `class` and `style` bindings.
- Use `NgOptimizedImage` for static images.

## Testing & Quality

- Use Vitest for unit testing.
- Test edge cases, error handling, and core logic.
- Keep tests fast, isolated, and type-safe (avoid casting to `any`).
- Ensure all CI checks (linting, tests, build) pass before completing tasks.

## Documentation and Tooling

- Use Node.js 24 and `npm ci`; this workspace uses npm.
- Read `docs/src/content/docs/ai/usage.md` for library integration rules.
- Edit documentation in `docs/src/content/docs/`; TypeDoc generates the `api/` pages.
- Mark complete TypeScript examples in recipe and AI pages for `npm run recipes:check`.
  Use HTML comments in Markdown and JSX comments in MDX (see [checked examples](CONTRIBUTING.md#checked-documentation-examples)).
- `npm run package:check` validates offline documentation, npm contents and Markdown endpoints.
- Run `npm run release:check` before completing changes to release or documentation tooling.
- Reuse `.github/workflows/main.yml` for release validation; publish its checked artifact.

## Development workflows

Before drafting, implementing or releasing behavior, consult the [OpenSpec index](openspec/README.md) and [validator review and ADR guidance](docs/engineering/validator-contracts.md). Keep proposed changes separate from accepted guarantees. Surface conflicting requirements and preserve existing regression expectations until a decision is recorded.

Keep repository skills in `.agents/skills/`. Use the matching workflow even when the request omits its name.

- [Author a development ticket](.agents/skills/author-development-ticket/SKILL.md) for issue drafts, creation and revisions.
- [Implement a GitHub feature](.agents/skills/implement-github-feature/SKILL.md) for public features, improvements and fixes, with or without an issue number.
- [Prepare a release](.agents/skills/prepare-release/SKILL.md) for version advice, release preparation and authorized publishing.

For every new or improved public feature, include the interactive demo, tests, consumer documentation, AI integration guidance, Markdown index and Unreleased notes in the same change. Apply the [feature checklist](.agents/skills/implement-github-feature/references/workflow-checklist.md) even when the ticket is silent.

Follow the [documentation responsibilities](CONTRIBUTING.md#documentation-responsibilities) when drafting tickets, implementing changes or preparing releases. `docs/src/content/docs/maintainers.mdx` describes who maintains the project and how to get involved. Do not put feature details, maintenance instructions or release notes there. Review both READMEs and change only those whose audience needs an update.
