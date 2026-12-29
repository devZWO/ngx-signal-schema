# Field presence

## Purpose

Make presence checks predictable for text, nullable selections and groups of fields whose participation depends on model state.

## Requirements

### Requirement: VAL-01 Meaning of empty

Individual validators SHALL use their own documented presence rules.

#### Scenario: Nullable selection

- **WHEN** a defined selection is false or zero
- **THEN** `requiredDefined` accepts it and rejects null and undefined

#### Scenario: Blank text

- **WHEN** the supplied text contains only whitespace
- **THEN** `requiredTrimmed` and `notOnlyBlank` both reject it

#### Scenario: Optional text

- **WHEN** the value is empty or nullish
- **THEN** `requiredTrimmed` rejects it and `notOnlyBlank` accepts it by default
- **AND** setting allowEmpty to false makes the latter reject it as well

### Requirement: VAL-02 Traversal defaults

`requiredAtLeastOne` SHALL traverse the root recursively when selectors are omitted. With selectors, only selected leaves and direct leaves of selected objects participate by default. An explicit recursive option SHALL override the default.

#### Scenario: One populated grandchild

- **WHEN** only contact.address.city is filled, email and contact.phone are empty, and all fields are active
- **THEN** the root call passes
- **AND** selecting email and contact without the option fails because city is nested below address
- **AND** selecting the same nodes with recursion enabled passes

#### Scenario: Direct leaf control

- **WHEN** only contact.phone is filled
- **THEN** the same three calls pass

### Requirement: VAL-03 Eligible fields and error ownership

`requiredAtLeastOne` SHALL skip excluded paths and inactive leaves in the traversed subtree. The default presence check SHALL treat `undefined`, `null` and the empty string (`''`) as unfilled. An explicit `isFilled` SHALL define the alternative check.

#### Scenario: Undefined value in an active field

- **WHEN** an active participating field has the value `undefined`, all other participating fields are empty and the default presence check applies
- **THEN** the group fails the at-least-one check

#### Scenario: Inactive group

- **WHEN** every potential participating leaf is disabled or hidden
- **THEN** the rule returns no error

#### Scenario: Excluded metadata

- **WHEN** only an explicitly excluded discriminator is populated and active eligible leaves remain empty
- **THEN** the discriminator cannot satisfy the requirement
- **AND** each participating active field receives the failure by default

#### Scenario: Dedicated error target

- **WHEN** the check fails and attachTo selects a field
- **THEN** only that target receives the group error

## Evidence

Compare [requiredDefined](../../../projects/ngx-signal-schema/src/lib/validators/required-defined.spec.ts), [requiredTrimmed](../../../projects/ngx-signal-schema/src/lib/validators/required-trimmed.spec.ts) and [notOnlyBlank](../../../projects/ngx-signal-schema/src/lib/validators/not-only-blank.spec.ts). For traversal see [the overloads and defaults](../../../projects/ngx-signal-schema/src/lib/validators/required-at-least-one.ts) and [existing cases](../../../projects/ngx-signal-schema/src/lib/validators/required-at-least-one.spec.ts). The [review notes](../../../docs/engineering/validator-contracts.md#open-evidence-questions) separate inferred coverage and conflicting evidence from verified behavior.
