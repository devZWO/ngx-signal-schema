# Reviewing validator contracts

Working draft for contributors. The scope of selective OpenSpec adoption and the ADR criteria are agreed. The example below is a reconstruction for review.

## When to write an OpenSpec change

Use a change when modifying a public API, an observable guarantee or a default. Include new capabilities, changes to how rules interact, shifts in responsibility and new automatic or asynchronous effects. A change to which field receives a validation error qualifies even if the TypeScript signatures stay the same.

Pure refactoring, tests, editorial corrections and fixes that restore an already specified guarantee need no separate change. For a regression, identify the existing guarantee and add a test that fails on the broken behavior.

## When to write an architecture decision record

Write an ADR when an architectural choice meets at least one of these criteria.

- It changes a fundamental boundary or assigns responsibility to a different owner.
- It affects several otherwise independent features.
- Reversing it would be costly or pose a substantial compatibility risk.
- It resolves a significant trade-off that future contributors need to understand.
- It changes a binding design boundary.

Use the ADR to explain the choice, alternatives and consequences. Keep observable behavior in the specification and examples in tests. Individual API methods, small refactorings, precise tolerances and routine browser workarounds rarely need a record of their own.

For example, changing a single validator’s documented default needs a specification change. Deciding once how all validators handle hidden or disabled subtrees would affect independent rules and warrant an ADR.

## Reconstructing existing guarantees

Start with cases where a small change could silently alter validation. Compare the original issue with public TSDoc, implementation and tests at a known revision. Describe the smallest input that distinguishes alternatives. Record conflicting evidence or missing coverage for review before adopting a guarantee. A historical suggestion or an implementation detail alone is insufficient.

### Candidate for review — default traversal in `requiredAtLeastOne`

[Issue #38](https://github.com/devZWO/ngx-signal-schema/issues/38) requested selection of object nodes and optional recursion. The [public overloads and implementation](../../projects/ngx-signal-schema/src/lib/validators/required-at-least-one.ts) distinguish the two call forms when the caller omits `recursive`.

Consider a form with empty `email` and `contact.phone` fields. Its only populated leaf is `contact.address.city`. All fields are visible and enabled. Use the default presence check and no exclusions.

| Call | Does the city participate? | Expected result |
| --- | --- | --- |
| `requiredAtLeastOne(path)` | Yes, the root is traversed recursively by default. | Pass |
| `requiredAtLeastOne(path, [p => p.email, p => p.contact])` | No, only direct leaves of the selected object participate by default. | Fail |
| `requiredAtLeastOne(path, [p => p.email, p => p.contact], { recursive: true })` | Yes, traversal includes nested leaves of the selected object. | Pass |

A useful control is to clear the city and fill only `contact.phone`. All three calls should then pass. This catches an implementation that skips selected objects entirely when recursion is off.

**Evidence at [8ba674e](https://github.com/devZWO/ngx-signal-schema/commit/8ba674e6dbfccf95b8582a19732bd5a329b4df09).** The [validator tests](../../projects/ngx-signal-schema/src/lib/validators/required-at-least-one.spec.ts) exercise explicit recursion and inactive subtrees. The proposed comparison isolates the omitted option in both overloads. Verify these cases together before promoting this example to a specification.
