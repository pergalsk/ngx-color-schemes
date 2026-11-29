import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { ColorSchemeConfig } from './ngx-color-schemes.types';
import { NgxColorSchemesService } from './ngx-color-schemes.service';

// Partial config is fine: missing values keep the defaults.
export function provideColorSchemes(
  config: Partial<ColorSchemeConfig>
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: ColorSchemeConfig, useValue: config },
    // create the service at startup so the saved scheme is applied
    provideEnvironmentInitializer(() => inject(NgxColorSchemesService)),
  ]);
}
