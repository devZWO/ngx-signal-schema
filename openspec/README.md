# Behavior contracts for ngx-signal-schema

## Scope

This initial baseline reconstructs selected behavior at [8ba674e](https://github.com/devZWO/ngx-signal-schema/tree/8ba674e6dbfccf95b8582a19732bd5a329b4df09) for review. Review each requirement against public documentation and the linked evidence before adopting the baseline. The initial import records no historical approval dates. Acceptance of an architecture record is a separate decision.

This first pass covers selected high-risk defaults and interactions. Numeric formats, MIME checks, directives and other uncovered helpers retain their documented contracts. Extend the baseline when changing those areas. Check [release notes](../CHANGELOG.md) for version availability.

| Capability | IDs | Scope |
| --- | --- | --- |
| [schema-composition](specs/schema-composition/spec.md) | CMP-01 to CMP-03 | Composition, branching, inactivity and optional blocks |
| [field-presence](specs/field-presence/spec.md) | VAL-01 to VAL-03 | Empty values, recursive traversal and error routing |
| [list-uniqueness](specs/list-uniqueness/spec.md) | UNQ-01 to UNQ-04 | Row comparison, draft conflicts and identity exclusions |

## When a change is required

Start an OpenSpec change for any public API addition or modification, changed observable guarantee or default, new interaction between capabilities, change in responsibility, or new automatic or asynchronous side effect. A TypeScript-compatible change can still break existing behavior.

Pure refactoring, tests, editorial corrections and fixes restoring an already specified guarantee need no separate change. Link the existing requirement for a restoration. An undocumented or contradictory case needs investigation before it can be classified as a fix.

For example, changing the default recipient of a duplicate error changes UNQ-02. Repairing a container error wrongly emitted under the existing items-only default restores that requirement.

## Working with a change

1. **Find the contract.** Read the relevant specifications and active changes. Keep IDs stable. If coverage is missing, compare the released documentation, issues, code and tests. Label differences and identify the revision. Do not invent historical decisions.
2. **Describe the delta.** Create a named change under `openspec/changes/` using the spec-driven schema. Record intent, affected capabilities and impact in the proposal. Put added, modified or removed requirements and concrete scenarios in the corresponding delta specs. Preserve unaffected scenarios when replacing a requirement. Use design notes for significant choices and tasks for verification and delivery.
3. **Resolve conflicts.** Record the user goal, existing guarantee, affected callers, costs and a recommended simpler or narrower alternative in the issue or PR. Keep disputed work open for the product owner's decision. Continue independent work. Never change expectations just to turn a failing check green.
4. **Verify and reconcile.** Follow the [feature checklist](../.agents/skills/implement-github-feature/references/workflow-checklist.md). Link the relevant tests and actual results. Keep the approved baseline intact during proposal review. Once implemented, reviewed and authorized for archival, integrate the approved deltas into the baseline, archive the change, review the resulting diff and validate again.

Use the [validator review guide](../docs/engineering/validator-contracts.md) for architecture decisions and evidence gaps. Review the affected form paths, caller types, defaults, disabled and hidden branches, reactive inputs and error recipients directly.

Accepted requirements describe behavior. Existing public guarantees still apply in uncovered areas. Evidence links document observations, and a passing test alone cannot create a new contract. Keep application-specific examples and dependencies outside this repository.

## Validation

After installing the locked development dependencies, run `npm run contracts:check` from the repository root. It uses the pinned local OpenSpec CLI and checks the capability inventory and repository references. Use the local CLI for `openspec list --specs` and `openspec new change <name>` for an agreed change. See [contract checks in the contributor guide](../CONTRIBUTING.md#contract-checks) for failure recovery and limitations. Report behavioral checks separately.
