# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-01

### Added

- Local reading of Hargassner pellet boilers over the telnet data stream (Nano-PK, firmware V14_1HAR_q1): boiler, return, flue gas and outdoor temperatures, power, oxygen and fault code.
- Scene triggers `boiler_fault`, `boiler_fault_cleared` and `boiler_offline`, scene action `refresh_boiler`, and the `boiler_status` dashboard widget.
- Configuration action to test the connection; manifest texts and documentation in English, French, German and Spanish.

### Changed

- Integration SDK checked: `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The demo devices, the Open-Meteo example driver and the template's demo triggers, action and widget.

[Unreleased]: https://github.com/gboulvin/gladys-hargassner/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-hargassner/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-hargassner/releases/tag/v1.1.0
