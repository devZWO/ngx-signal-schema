# Reviewing validator contracts

Use this guide to review schema and validator changes. The example below shows how to reconstruct a default and identify gaps in the evidence.

## When to write an OpenSpec change

Apply the [shared selection rules](../../openspec/README.md#when-a-change-is-required). Even a change to which field receives a validation error can require a change when all signatures remain compatible.

## Reviewing interactions

Review interactions directly against the relevant guarantees and tests. A separate behavior matrix is unnecessary at present. Revisit that choice if interactions across rules become difficult to track.

## When to write an architecture decision record

Write an ADR when an architectural choice meets at least one of these criteria.

- It changes a fundamental boundary or assigns responsibility to a different owner.
- It affects several otherwise independent features.
- Reversing it would be costly or pose a substantial compatibility risk.
- It resolves a significant trade-off that future contributors need to understand.
- It changes a binding design boundary.

Use the ADR to explain the choice, alternatives and consequences. Keep observable behavior in the specification and examples in tests. Individual API methods, small refactorings, precise tolerances and routine browser workarounds rarely need a record of their own.

For example, changing a single validator’s documented default needs a specification change. Deciding once how all validators handle hidden or disabled subtrees would affect independent rules and warrant an ADR.

## ADR review and acceptance

Agents may draft a new decision as `Proposed` or reconstruct an existing decision as `Reconstructed`. Both await review. While reconstructing a decision, cite the available evidence and distinguish later analysis from documented discussions. Do not infer past intent from code or a closed issue alone.

Only the project owner can explicitly accept an individual ADR. On confirmation, replace the draft status with `Accepted` and set `Date` to the confirmation date. Keep the decision, trade-offs and relevant sources. Remove temporary review labels and any unsupported claims about which alternatives were considered at the time. The commit history preserves the draft.

Use `Rejected` for a declined decision worth retaining, `Deprecated` for a retired decision and `Superseded` when a new accepted record replaces it.

## Reconstructing existing guarantees

Start with cases where a small change could silently alter validation. Compare the original issue with public TSDoc, implementation and tests at a known revision. Describe the smallest input that distinguishes alternatives. Record conflicting evidence or missing coverage for review before adopting a guarantee. A historical suggestion or an implementation detail alone is insufficient.

### Default traversal in `requiredAtLeastOne`

[Issue #38](https://github.com/devZWO/ngx-signal-schema/issues/38) requested selection of object nodes and optional recursion. The [public overloads and implementation](../../projects/ngx-signal-schema/src/lib/validators/required-at-least-one.ts) distinguish the two call forms when the caller omits `recursive`.

Consider a form with empty `email` and `contact.phone` fields. Its only populated leaf is `contact.address.city`. All fields are visible and enabled. Use the default presence check and no exclusions.

| Call | Does the city participate? | Expected result |
| --- | --- | --- |
| `requiredAtLeastOne(path)` | Yes, the root is traversed recursively by default. | Pass |
| `requiredAtLeastOne(path, [p => p.email, p => p.contact])` | No, only direct leaves of the selected object participate by default. | Fail |
| `requiredAtLeastOne(path, [p => p.email, p => p.contact], { recursive: true })` | Yes, traversal includes nested leaves of the selected object. | Pass |

A useful control is to clear the city and fill only `contact.phone`. All three calls should then pass. This catches an implementation that skips selected objects entirely when recursion is off.

**Evidence at [8ba674e](https://github.com/devZWO/ngx-signal-schema/commit/8ba674e6dbfccf95b8582a19732bd5a329b4df09).** The [validator tests](../../projects/ngx-signal-schema/src/lib/validators/required-at-least-one.spec.ts) exercise explicit recursion and inactive subtrees. The proposed comparison isolates the omitted option in both overloads. See [VAL-02](../../openspec/specs/field-presence/spec.md#requirement-val-02-traversal-defaults) for the reconstructed behavior.

## Open evidence questions

- **VAL-02.** The root and selector defaults are documented and implemented. Check the same nested model with the option omitted in both overloads and with explicit overrides. Existing tests with explicit options alone cannot detect an inverted default. Treat the comparison above as a proposed regression case.
- **VAL-03.** The [default presence check](../../projects/ngx-signal-schema/src/lib/validators/required-at-least-one.ts) uses `value != null && value !== ''`. This also treats `undefined` as unfilled. The public TSDoc lists only `null` and the empty string. Confirm how the default should handle an active leaf with an undefined value before adding a guarantee. A caller-supplied `isFilled` still defines its own policy.
- **Blank text error metadata.** The [2.2.0 notes](../../CHANGELOG.md) say omitted options remain undefined. In the [validator](../../projects/ngx-signal-schema/src/lib/validators/not-only-blank.ts), the nonempty invalid-text path supplies an empty object when options are absent. The [existing assertions](../../projects/ngx-signal-schema/src/lib/validators/not-only-blank.spec.ts) cover supplied options. Confirm the intended public payload and check the published package before deciding on a correction. VAL-01 covers presence only.
