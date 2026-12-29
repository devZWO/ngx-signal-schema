# List and draft uniqueness

## Purpose

Distinguish duplicate rows already present in a form from a proposed change that must be checked without modifying the saved list.

## Requirements

### Requirement: UNQ-01 Row comparison

`unique` SHALL compare distinct rows. Default comparison trims strings and ignores case, and uses strict equality otherwise. Custom pairwise equality and key selection SHALL be mutually exclusive.

#### Scenario: Text duplicates

- **WHEN** two strings differ only by case and surrounding whitespace
- **THEN** the default comparison flags both rows

#### Scenario: Repeated alias

- **WHEN** one row emits a key twice and no other row emits it
- **THEN** that row does not conflict with itself

#### Scenario: Shared keys

- **WHEN** several rows share one or more emitted keys
- **THEN** flag all affected rows once each
- **AND** compare keys with SameValueZero without coercing numbers to strings or normalizing the caller’s keys

### Requirement: UNQ-02 Error destinations

`unique` SHALL attach errors to affected items by default and honor the selected destination.

#### Scenario: Change destination

- **WHEN** a reactive destination changes from items to container while duplicates remain
- **THEN** the container receives the error instead of the rows

#### Scenario: Both destinations

- **WHEN** the caller requests both destinations
- **THEN** each affected item receives one error and the container receives one error

### Requirement: UNQ-03 Draft isolation

`uniqueCandidate` SHALL compare a draft against a reactive saved list using caller-selected keys and report a conflict on the draft only. It MUST NOT write to the saved list.

#### Scenario: Saved list changes

- **WHEN** an item sharing a draft alias is added without editing the draft
- **THEN** a draft conflict appears and disappears after removal of the last matching item

#### Scenario: Empty key set

- **WHEN** the draft emits no keys
- **THEN** the rule reports no conflict even when stored rows duplicate each other

### Requirement: UNQ-04 Rename identity

An exclusion SHALL apply only when exactly one saved row has the requested identity. The exclusion ID and identity selector are supplied together.

#### Scenario: Unambiguous rename

- **WHEN** only the edited row shares the draft key and its ID is unique
- **THEN** the matching row is skipped and the draft passes

#### Scenario: Ambiguous identity

- **WHEN** two rows have the excluded ID and one has a matching key
- **THEN** neither is skipped and the draft fails

#### Scenario: Identity changes

- **WHEN** the requested ID changes from numeric zero to the string zero and only the numeric ID exists
- **THEN** the numeric row participates again without a draft edit

## Evidence

See [row comparison and destinations](../../../projects/ngx-signal-schema/src/lib/validators/unique.spec.ts), [draft cases](../../../projects/ngx-signal-schema/src/lib/validators/unique-candidate.spec.ts) and the [draft validator](../../../projects/ngx-signal-schema/src/lib/validators/unique-candidate.ts). Key selection and draft validation are recorded in the [2.2.0 changelog](../../../CHANGELOG.md). Check the installed version before recommending either API.
