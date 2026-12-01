# ngx-color-schemes

Angular library for light / dark mode.

- A toggle component that cycles: light → dark → system.
- A service to read and set the scheme from code.
- The chosen scheme is saved in `localStorage` and applied on startup.
- "System" follows the OS / browser setting (`prefers-color-scheme`).

The library only adds a CSS class to `<html>`. You write the styles.

## Compatibility

| ngx-color-schemes | Angular |
|---|---|
| 2.x | 22+ |
| 0.3.x | 17 |

> Version 1.0.x was published by mistake. Do not use it.

## Install

```sh
npm install ngx-color-schemes
```

## Setup

### Standalone apps

Provide the config in your app config:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideColorSchemes } from 'ngx-color-schemes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideColorSchemes({
      lightSchemeClass: 'light-theme',
      darkSchemeClass: 'dark-theme',
    }),
  ],
};
```

Then import `NgxColorSchemesComponent` in any component that uses it:

```ts
import { Component } from '@angular/core';
import { NgxColorSchemesComponent } from 'ngx-color-schemes';

@Component({
  selector: 'app-header',
  imports: [NgxColorSchemesComponent],
  template: `<ngx-color-schemes></ngx-color-schemes>`,
})
export class HeaderComponent {}
```

### NgModule apps

Import `NgxColorSchemesModule.forRoot()` **once**, in the root module:

```ts
@NgModule({
  imports: [
    NgxColorSchemesModule.forRoot({
      lightSchemeClass: 'light-theme',
      darkSchemeClass: 'dark-theme',
    }),
  ],
})
export class AppModule {}
```

Importing `NgxColorSchemesModule` in a second module throws an error. In other modules or standalone components, import `NgxColorSchemesComponent` directly.

### Config

All config values are optional. Missing values keep the defaults:

| Option | Default |
|---|---|
| `lightSchemeClass` | `light-scheme` |
| `darkSchemeClass` | `dark-scheme` |
| `storageKey` | `color-scheme-preference` |

For example `provideColorSchemes({ darkSchemeClass: 'dark-theme' })` uses `dark-theme` and the default light class. `forRoot()` works the same way.

## Styling

The service puts one class on `<html>`:

- light → `light-scheme`
- dark → `dark-scheme`
- system → no class (use `prefers-color-scheme`)

Example with the default class names:

```css
/* light (default) */
html {
  color-scheme: light;
  --bg: #ffffff;
  --text: #1a1a1a;
}

/* dark: chosen by the user */
html.dark-scheme {
  color-scheme: dark;
  --bg: #121212;
  --text: #f0f0f0;
}

/* dark: "system" and the OS is dark */
@media (prefers-color-scheme: dark) {
  html:not(.light-scheme) {
    color-scheme: dark;
    --bg: #121212;
    --text: #f0f0f0;
  }
}

body {
  background: var(--bg);
  color: var(--text);
}
```

## Toggle component

```html
<ngx-color-schemes [size]="24"></ngx-color-schemes>
```

| Input | Type | Default | What it does |
|---|---|---|---|
| `size` | `number` | `32` | Icon width and height in px |

- Click, Enter or Space switches to the next scheme: light → dark → system → light.
- The icon shows the current choice (sun, moon, or system icon).
- It works with the keyboard and screen readers (`role="button"`, `aria-label="Color scheme: light"` etc.).

### Icon components

The icon components are exported too and can be imported on their own:

- `NgxIconLightComponent` (`<ngx-icon-light>`)
- `NgxIconDarkComponent` (`<ngx-icon-dark>`)
- `NgxIconSystemComponent` (`<ngx-icon-system>`)

Each has an optional `size` input. Without it, the icon fills its parent (`100%`).

## Service API

Inject `NgxColorSchemesService` to work with the scheme from code:

```ts
import { Component, inject } from '@angular/core';
import { NgxColorSchemesService } from 'ngx-color-schemes';

@Component({
  selector: 'app-settings',
  template: `<button (click)="dark()">Dark</button>`,
})
export class SettingsComponent {
  private readonly colorSchemes = inject(NgxColorSchemesService);

  dark(): void {
    this.colorSchemes.setDarkScheme();
  }
}
```

Scheme values come from the `SCHEMES` enum: `SCHEMES.LIGHT`, `SCHEMES.DARK`, `SCHEMES.SYSTEM`.

### Methods

| Method | What it does |
|---|---|
| `setLightScheme()` | Use light and save it |
| `setDarkScheme()` | Use dark and save it |
| `setSystemScheme()` | Follow the system and clear the saved value |
| `setUserScheme(scheme)` | Same as the three above, with a `SCHEMES` value |
| `getScheme()` | The scheme in use now: `LIGHT` or `DARK` ("system" is resolved) |
| `getSystemPreference()` | The OS / browser scheme: `LIGHT` or `DARK` |
| `setPreferredScheme()` | **Deprecated.** The saved scheme is applied automatically now. Still safe to call |

### Observables

| Observable | Emits |
|---|---|
| `userSchemeChange` | The user choice: `LIGHT`, `DARK` or `SYSTEM`. Emits the current value on subscribe, then each change |
| `systemSchemeChange` | The OS / browser scheme: `LIGHT` or `DARK`. Emits the current value on subscribe, then each change |
| `schemeChange` | The scheme in use: `LIGHT` or `DARK`. Emits only when it changes (not on subscribe) |

```ts
this.colorSchemes.schemeChange.subscribe((scheme) => {
  console.log('Now using', scheme); // 'LIGHT' or 'DARK'
});
```

## Saved scheme

- The chosen scheme is saved in `localStorage` as `LIGHT` or `DARK` (no value = follow the system).
- The saved scheme is applied to `<html>` automatically at startup when you use `provideColorSchemes()` or `forRoot()`. Without them, it is applied when the service is first created.
- Older versions saved the CSS class name. Those values are still read and rewritten as `LIGHT` / `DARK`, so you can rename classes in the config without losing the user's choice.

## SSR

The library is safe to use with server-side rendering:

- On the server, the scheme is stored in memory (no `localStorage`).
- On the server, the system scheme is always `LIGHT` (no `matchMedia`).

You can replace these parts with your own providers. They are exported:

- `ColorSchemeStorage` (base class), `LocalColorSchemeStorage`, `MemoryColorSchemeStorage`
- `SystemSchemeSource` (base class), `MediaQuerySystemSchemeSource`, `FixedSystemSchemeSource`

```ts
providers: [
  provideColorSchemes({}),
  { provide: ColorSchemeStorage, useClass: MemoryColorSchemeStorage },
],
```

## Development

```sh
npm install
npm start                      # demo app at http://localhost:4200 (uses the library source)
npm run build:lib              # build to dist/ngx-color-schemes and copy README, LICENSE, CHANGELOG
npx ng test ngx-color-schemes  # unit tests (Karma)
```

Publish from the build output:

```sh
cd dist/ngx-color-schemes
npm publish
```

## License

[MIT](LICENSE)
