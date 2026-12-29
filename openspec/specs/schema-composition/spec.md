# Schema composition

## Purpose

Build reusable Signal Forms schemas and keep optional data addressable as conditions change. Callers retain control over rendering and domain conversion.

## Requirements

### Requirement: CMP-01 Composition on the supplied path

`compose` SHALL combine the base and supplied extensions on the same path. Extensions may be schema functions.

#### Scenario: Adding an independent rule

- **WHEN** an extension disables one field and the base requires another
- **THEN** both rules apply within the composed subtree

### Requirement: CMP-02 Conditional selection

`applyIf` SHALL apply the then schema while its condition holds and the else schema while it does not. `inactive` SHALL combine hidden and disabled behavior.

#### Scenario: Conditional field

- **WHEN** the false branch makes the field inactive
- **THEN** its hidden and disabled states are set and the inactive field contributes no validation error

#### Scenario: Active branch

- **WHEN** the condition selects a schema that requires the field
- **THEN** the requirement participates while the field is active

### Requirement: CMP-03 Optional block ownership

`applyOptional` and `optionalBlock` SHALL apply the selected rules to the data subtree using the block’s enablement metadata. A custom enablement predicate SHALL control branch selection when supplied.

#### Scenario: Disabled block

- **WHEN** the block is disabled and the caller supplied otherwise rules
- **THEN** the otherwise rules govern the data and the enabled branch is inactive

#### Scenario: Default boolean mapping

- **WHEN** a value is wrapped with `mapToOptionalBlock` without an explicit enabled flag
- **THEN** it starts enabled and `mapFromOptionalBlock` returns the data
- **AND** mapping a disabled boolean block back returns null

## Evidence

See [compose](../../../projects/ngx-signal-schema/src/lib/composition/compose.spec.ts), [applyIf](../../../projects/ngx-signal-schema/src/lib/composition/apply-if.spec.ts), [inactive](../../../projects/ngx-signal-schema/src/lib/rules/inactive.spec.ts) and [optional block tests](../../../projects/ngx-signal-schema/src/lib/structure/optional-block.spec.ts). The [usage guide](../../../docs/src/content/docs/ai/usage.md) assigns visibility rendering to the template.
