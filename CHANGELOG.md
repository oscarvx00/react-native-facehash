# Changelog

## [1.1.0](https://github.com/oscarvx00/react-native-facehash/compare/v1.0.0...v1.1.0) (2026-12-01)

### Features

* add standalone face components ([e56f786](https://github.com/oscarvx00/react-native-facehash/commit/e56f786f633764b2502a5029025c51159adaab55))
* animate eye blinking with enableBlink ([304f0d3](https://github.com/oscarvx00/react-native-facehash/commit/304f0d3b2561e9818a4328c6f36b16c628158177))

### Bug Fixes

* **avatar:** load AvatarImage through onLoad/onError and forward its props ([ead11c7](https://github.com/oscarvx00/react-native-facehash/commit/ead11c76d4c0de493bcb88fe8536f0893af7590e))
* export stringHash and color palettes from the package root ([b84c749](https://github.com/oscarvx00/react-native-facehash/commit/b84c74964101984ff0d7d49186a95884a6283230))
* forward View props and ref from Facehash ([7a046e9](https://github.com/oscarvx00/react-native-facehash/commit/7a046e9520ed8f91187d05abf4c48d768098cff5))
* match the original gradient fade and initial alignment ([3db6685](https://github.com/oscarvx00/react-native-facehash/commit/3db6685234f1083e6ae95880ef698f166f283334))

## [1.0.0](https://github.com/oscarvx00/react-native-facehash/compare/v0.3.3...v1.0.0) (2026-12-01)

### ⚠ BREAKING CHANGES

* Avatars rendered inside a FacehashProvider without explicit
`size` or `shape` props now use the provider values instead of the previous
defaults (32 and "circle"). Pass `size` and `shape` explicitly to keep the
old behavior.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

### Features

* make Avatar inherit size and shape from FacehashProvider ([16be83f](https://github.com/oscarvx00/react-native-facehash/commit/16be83fa48130ebb17bf17921e2041162195f393))
