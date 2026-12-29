# Contributing to ngx-signal-schema

Thank you for your interest in contributing to `ngx-signal-schema`! We welcome contributions from the community to help make this library better.

By submitting a contribution (including code, documentation, issues, or pull requests), you agree that your contribution is licensed under the same MIT License that covers the project
and that your contributions may be modified, redistributed, and used commercially as part of the project without additional approval or compensation.

You confirm that:

you have the right to submit the contribution,
the contribution is your original work or appropriately licensed,
you grant the project maintainers the perpetual, worldwide, non-exclusive, royalty-free right to use, modify, distribute, sublicense, and relicense your contribution as part of the project.

All contributions are considered to be provided under the MIT License unless explicitly stated otherwise.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for everyone.

## Getting Started

### Prerequisites

- Node.js 24
- npm

### Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/ngx-signal-schema.git
   cd ngx-signal-schema
   ```

2. Install dependencies:
   ```bash
   npm ci
   ```

## Development Workflow

### Building the Library

To build the library, run:
```bash
npm run build
```

### Running Tests

We use Vitest for testing. You can run the tests using:
```bash
npm test
```

To run tests in watch mode:
```bash
npx vitest
```

### Formatting

We use Prettier for code formatting. Please ensure your code follows the project's formatting rules:
```bash
npx prettier --write .
```

## Behavior and architecture

Start with the [behavior contracts](openspec/README.md) and [validator review and ADR guidance](docs/engineering/validator-contracts.md). OpenSpec describes observable behavior, while an ADR explains a durable architectural choice. Use the [selection rules](openspec/README.md#when-a-change-is-required) to decide whether a separate change is needed. Include the affected IDs and evidence in the PR. Keep unresolved proposals out of consumer usage instructions.

## Contract checks

Run `npm run contracts:check` after installing the locked dependencies on Node 24. This uses the pinned local OpenSpec CLI (no on-demand downloads) and checks baseline and active-change discovery separately, the linked capability inventory, repository Markdown links and heading fragments, skill metadata, contract IDs and applicable ADR metadata. The same command runs in the CI lint job, including release-validation calls that skip site builds, and once in `npm run release:check`.

If it fails, follow the reported path, ID or OpenSpec diagnostic. Repair the source link, inventory, definition or delta rather than weakening the checks. Run `npm run contracts:test` to exercise isolated positive and negative tooling fixtures. Archived changes, external URLs and fenced/indented code examples are outside this structural check; it checks local Markdown links rather than rendered HTML/MDX or generated API pages. Open evidence questions and proposed decisions remain reviewable. The check cannot establish behavior, sufficiency of evidence or owner approval.

## Documentation responsibilities

Choose the destination by the reader's question. Review both READMEs for public changes. Update each only when its answer changes. Link to the detailed source instead of duplicating it.

- **Who is responsible?** `docs/src/content/docs/maintainers.mdx` introduces the project, its maintainers, contact and contribution channels, issue reporting and license. Edit it only when these facts change. Keep feature descriptions, API examples, implementation decisions, setup commands, tests, release steps and version history off this page.
- **What does this project offer?** The root `README.md` helps GitHub visitors assess the library, find the demo and docs, and start local development. Keep the overview selective. Avoid exhaustive API lists, detailed tutorials and release logs.
- **How do I use the installed package?** `projects/ngx-signal-schema/README.md` covers installation, supported peers, public imports, common usage, defaults, limitations and links that work from npm. Exclude repository setup, internal APIs, CI instructions and unpublished APIs presented as available.
- **What changed for consumers?** Root `CHANGELOG.md` records user-visible changes, compatibility impact and migration links. Add pending changes under `## Unreleased` and move them into the matching version at release. Exclude plans, implementation diaries, raw commit lists, test reports and tutorials.
- **How does a feature work?** Explain behavior in concepts, show complete use cases in recipes and document the public contract in TSDoc. Keep upgrade steps in migration guidance. Regenerate TypeDoc pages from source.
- **How should an AI client integrate it?** Put selection rules, version checks, fallbacks and checked public examples in `docs/src/content/docs/ai/usage.md`. Check the generated `llms.txt` against the source pages. Keep repository automation instructions in `AGENTS.md` and the skills.
- **How do contributors work on the project?** Keep recurring setup, checks and contribution procedures in `CONTRIBUTING.md`. Use [Build and release checks](#build-and-release-checks) for validation and publishing procedures. Avoid per-feature development logs. Explain implementation constraints next to the code, capture regressions in tests and report execution results in the issue or pull request.

When a ticket requests “maintainer guidance” or “developer documentation”, identify the information it needs. Route it by purpose using the rules above. The wording alone never requires a change to the Maintainers page.

For example, show how to choose between `keys` and `equalFn` in the list recipe. Document the option types in TSDoc and test where validation errors appear. Leave the Maintainers page untouched.

## Build and release checks

Run these checks from the repository root after setup.

- `npm run release:check`: lint, Vitest tests (including tooling tests), the complete
  Pages build, documentation example compilation and npm package validation.
- `npm run recipes:check`: extract marked TypeScript blocks from recipes and the
  AI guide, then compile them against `dist/ngx-signal-schema` with strict Angular
  template checking. This checks types and templates; runtime behavior is covered
  by the library and demo tests.
- `npm run package:check`: rebuild the library and docs, inspect `npm pack --dry-run`,
  and validate packaged documentation links and the published Markdown index.
- `npm run pages:build`: assemble the docs and hash-routed demo in `docs/dist`.

### Checked documentation examples

In Markdown, put `<!-- recipe-check: example.ts -->` directly before a TypeScript
fence. In MDX, use a JSX comment instead:

```text
{/* recipe-check: example.ts */}
```

Every recipe and AI guide must have at least one marked block. Blocks with the same filename on a page
are concatenated in document order, so step-by-step examples can share types and
imports. Filenames must be unique across pages. Keep illustrative fragments
unmarked and mark the runnable steps that assemble a complete example.

The temporary sources and compiler configuration are recreated in
`tmp/recipe-check/`. Edit the documentation source rather than these files.

### GitHub Actions

`main.yml` runs CI and exposes `workflow_call` inputs for release validation.
`publish.yml` reuses it and publishes the validated artifact via npm trusted
publishing and provenance: prereleases use `NPM_DIST_TAG=next`, stable releases
use `NPM_DIST_TAG=latest`. Configure npm's trusted publisher for `publish.yml`.

`static.yml` deploys docs and demo together on a published release or a manual
workflow run. Set the repository's Pages source to GitHub Actions.

## Coding Standards

Please follow these guidelines to ensure consistency and quality across the codebase.

### TypeScript Best Practices

- **Strict Typing**: Always use strict type checking. Avoid the `any` type; use `unknown` if the type is truly uncertain.
- **Type Inference**: Prefer type inference when the type is obvious.
- **Functional Approach**: Favor functional programming patterns and immutability.

### Angular Best Practices

- **Signals**: Use Signals for state management and local component state.
- **Derived State**: Use `computed()` for all derived state.
- **Standalone Components**: All components must be standalone (this is the default in our Angular version).
- **Change Detection**: Use `ChangeDetectionStrategy.OnPush` for all components.
- **Host Bindings**: Do NOT use `@HostBinding` or `@HostListener`. Use the `host` object in the `@Component` or `@Directive` decorator instead.
- **Inputs & Outputs**: Use the `input()` and `output()` functions instead of decorators.
- **Dependency Injection**: Use the `inject()` function instead of constructor injection.
- **Control Flow**: Use native control flow syntax (`@if`, `@for`, `@switch`) instead of structural directives like `*ngIf`.
- **Styling**: Do NOT use `ngClass` or `ngStyle`. Use standard `class` and `style` bindings (e.g., `[class.active]="isActive()"`).
- **Templates**: Keep templates simple and avoid complex logic. Prefer inline templates for small components.
- **Images**: Use `NgOptimizedImage` for static images.

## Pull Request Process

1. **Create a Branch**: Create a new branch for your feature or bug fix.
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. **Make Changes**: Implement your changes following the coding standards.
3. **Add Tests**: Ensure your changes are covered by tests.
4. **Verify Build**: Run `npm run build` and `npm test` to ensure everything works as expected.
5. **Submit PR**: Open a Pull Request against the `main` branch. Provide a clear description of the changes and link any relevant issues.

## Reporting Issues

If you find a bug or have a feature request, please open an issue on GitHub.
- Use a descriptive title.
- Provide steps to reproduce for bugs.
- Explain the motivation and use case for feature requests.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
