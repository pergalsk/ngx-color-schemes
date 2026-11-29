# NgxColorSchemes

This library was generated with [Angular CLI](https://github.com/angular/angular-cli) version 14.2.0.

## Compatibility

| ngx-color-schemes | Angular |
|---|---|
| 2.x | 22+ |
| 1.x | 17 |

## Usage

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

### Saved scheme

- The chosen scheme is saved in `localStorage` as `LIGHT` or `DARK` (no value = follow the system).
- The saved scheme is applied to `<html>` automatically at startup when you use `provideColorSchemes()` or `forRoot()`. Without them, it is applied when the service is first created.
- You no longer need to call `setPreferredScheme()`. It is deprecated but still safe to call.
- Older versions saved the CSS class name. Those values are still read and rewritten as `LIGHT` / `DARK`, so you can rename classes in the config without losing the user's choice.

### Icon components

The icon components are exported too and can be imported on their own:

- `NgxIconLightComponent` (`<ngx-icon-light>`)
- `NgxIconDarkComponent` (`<ngx-icon-dark>`)
- `NgxIconSystemComponent` (`<ngx-icon-system>`)

Each has an optional `size` input.

## Code scaffolding

Run `ng generate component component-name --project ngx-color-schemes` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module --project ngx-color-schemes`.
> Note: Don't forget to add `--project ngx-color-schemes` or else it will be added to the default project in your `angular.json` file. 

## Build

Run `ng build ngx-color-schemes` to build the project. The build artifacts will be stored in the `dist/` directory.

## Publishing

After building your library with `ng build ngx-color-schemes`, go to the dist folder `cd dist/ngx-color-schemes` and run `npm publish`.

## Running unit tests

Run `ng test ngx-color-schemes` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
