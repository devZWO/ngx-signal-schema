# Public feature checklist

Apply the [documentation responsibilities](../../../../CONTRIBUTING.md#documentation-responsibilities) during ticket drafting, implementation and release review. For a new or improved public feature, deliver the following together even if the request mentions only code. For fixes and internal changes, document the actual impact and skip unrelated edits. An accurate existing page may stay unchanged when you can identify the passage that already covers the behavior.

## Check the behavior contract

- [ ] Link the [applicable requirements](../../../../openspec/README.md) and the approved scope. Explain any missing coverage or exemption. Use the [review guide](../../../../docs/engineering/validator-contracts.md) to check type compatibility, empty and inactive cases, reactivity, error ownership and ADR impact.
- [ ] For changed specifications, run `openspec validate --all --strict --no-interactive` and report the result separately from application checks. Preserve scope decisions and remaining gaps.

## Make the feature observable

- [ ] Extend the closest example in `projects/demo-form/src/app/examples/` and check `app.routes.ts` and navigation. Show the input values, validation state and which field owns each error. Give users a starting state, instructions, visible expected outcome and a reset or retry. Show the default and changed behavior plus a meaningful failure or boundary case. Use the same public imports a consumer would use.
- [ ] Exercise the interaction in the demo component tests and check it in the running demo via `npm start`. Verify keyboard operation, focus, accessible names, feedback and contrast. Check WCAG AA and AXE for affected states as required by `.junie/guidelines.md`.
- [ ] Test the public contract and regressions with typed Vitest fixtures. Include type checks and reactive value changes when relevant. Inspect coverage for affected branches.

## Keep the developer experience consistent

- [ ] Document affected public symbols in TSDoc, including defaults, limits, side effects, errors and examples. Reuse an existing `@category` where possible. Check TypeDoc output and navigation in `docs/astro.config.mjs`. Preserve existing links. The API router is category-based. Check the explicit recipe sidebar as well.
- [ ] Update the relevant concept and practical recipe under `docs/src/content/docs/`. Link the concept, recipe, API and live demo. Explain migrations where needed. Document implementation constraints near the code and cover them in tests.
- [ ] Review the final diff. If the Maintainers page changed, identify which project or contact fact changed. Keep feature and maintenance details off `maintainers.mdx`.
- [ ] Review the root `README.md` for discovery and `projects/ngx-signal-schema/README.md` for installed-package usage. Update only affected guidance and check links from each destination. Record the consumer impact in root `CHANGELOG.md` under `## Unreleased` (create the section if missing).

## Enable correct AI-assisted integration

- [ ] Update `docs/src/content/docs/ai/usage.md` with when to use the feature, when to choose an alternative, a minimal checked example importing from `@devzwo/ngx-signal-schema`, limitations and a common mistake. Verify the installed declarations and peer range. Give the first supported version when verified. Mark new unpublished work as unreleased. For uncertain historical availability, require a declaration check. Give a safe alternative for older installs. Avoid private imports and invented fallbacks.
- [ ] Mark complete examples with a unique `<!-- recipe-check: feature-name.ts -->` immediately before a `ts` fence. In MDX use `{/* recipe-check: feature-name.ts */}`. Each recipe and AI guide needs a checked example. Same-page steps may share a filename to compile together. Keep context-only snippets unmarked. Confirm the new example is actually included by `scripts/check-recipes.mjs`.
- [ ] `docs/src/pages/llms.txt.ts` discovers Markdown and MDX pages. Check source titles, links and `llmsIndex` in `scripts/docs-format.mjs`. Change the generator only if discovery or output needs to change. Verify the built `docs/dist/llms.txt`, follow changed links to generated Markdown and inspect the packaged `dist/ngx-signal-schema/ai/usage.md` and offline recipe links. Check that the example works using only the installed package and the documented peers. Fix sources or generators, never patch build outputs or generated API pages by hand.

## Evidence

Use Node 24 and `npm ci`. Run `npm run demo:test` for demo changes and `npm run release:check` for final validation. The latter runs lint, Vitest including tooling tests, Pages builds, recipe compilation and package validation. Report coverage, the actual demo interaction and any missing browser or accessibility checks. Compilation alone does not exercise the UI.
