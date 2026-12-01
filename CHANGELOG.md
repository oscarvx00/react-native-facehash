# Changelog

## [1.0.0](https://github.com/oscarvx00/react-native-facehash/compare/v0.3.3...v1.0.0) (2026-12-01)

### ⚠ BREAKING CHANGES

* Avatars rendered inside a FacehashProvider without explicit
`size` or `shape` props now use the provider values instead of the previous
defaults (32 and "circle"). Pass `size` and `shape` explicitly to keep the
old behavior.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

### Features

* make Avatar inherit size and shape from FacehashProvider ([16be83f](https://github.com/oscarvx00/react-native-facehash/commit/16be83fa48130ebb17bf17921e2041162195f393))
