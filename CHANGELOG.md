# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.1] - 2026-12-01

### Changed

- `NgxColorSchemesService` uses `inject()` instead of constructor parameters. This only matters if you create the service by hand with `new NgxColorSchemesService(...)`.
- The library is built with `@angular/build:library`. The published `package.json` now also has `main` and `types` fields.

### Added

- The package includes the README, `LICENSE` (MIT) and this CHANGELOG.

## [2.0.0] - 2026-11-30

### Breaking changes

- Needs Angular 22 or newer (peer dependencies `@angular/core` and `@angular/common` `^22.0.0`).
- `NgxColorSchemesComponent` is standalone. Its internal members were removed (`container`, `cdr`, `schemeMap`, `schemeChange$`, `createIcon()`), and `scheme` is now read-only.
- The value saved in `localStorage` is now `LIGHT` / `DARK` instead of the CSS class name. Old values are migrated automatically, but older library versions can not read the new value.
- The saved scheme is applied to `<html>` automatically at startup (with `provideColorSchemes()` or `forRoot()`). You no longer need to call `setPreferredScheme()`.

### Added

- `provideColorSchemes(config)` for standalone apps.
- Standalone components. The icon components `NgxIconLightComponent`, `NgxIconDarkComponent` and `NgxIconSystemComponent` are exported.
- Storage and system scheme helpers are exported: `ColorSchemeStorage`, `LocalColorSchemeStorage`, `MemoryColorSchemeStorage`, `SystemSchemeSource`, `MediaQuerySystemSchemeSource`, `FixedSystemSchemeSource`.
- Accessible toggle: `role="button"`, `tabindex="0"`, `aria-label`, and Enter / Space switch the scheme.
- Unit tests for the service, component, providers and helpers.

### Changed

- Partial config: `provideColorSchemes()` and `forRoot()` accept any subset of options. Missing values keep the defaults (before, a config with only one class was ignored).
- `forRoot()` uses `provideColorSchemes()` internally.
- `schemeChange` emits the scheme in use (`LIGHT` / `DARK`) each time it changes.
- The toggle icon is rendered from the template (no dynamic component creation).

### Deprecated

- `setPreferredScheme()`. It is still safe to call.

### Fixed

- SSR-safe storage and system detection: no `localStorage` or `matchMedia` access on the server. Blocked or full storage never throws.
- `getScheme()` returns the system scheme when the user picked "system".
- The icon size updates when the `size` input changes.

## Older versions

- 0.3.x: Angular 17.
- 1.0.x: published by mistake. Do not use it.

[2.0.1]: https://github.com/pergalsk/ngx-color-schemes/releases/tag/v2.0.1
[2.0.0]: https://github.com/pergalsk/ngx-color-schemes/releases/tag/v2.0.0
