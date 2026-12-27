# Changelog

## 2.2.0

- Add opt-in `uniqueCandidate()` validation for unsaved drafts against reactive
  saved lists, with unique-ID exclusion and draft-field-only errors.
- Add the mutually exclusive `keys` option to `unique()` for detecting shared
  comparison keys across array rows while preserving field-tree error ownership.
- Preserve the configured error options in `notOnlyBlank()` validation metadata,
  leaving them undefined when no options are provided.