import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { ColorSchemeConfig } from './ngx-color-schemes.types';
import { NgxColorSchemesService } from './ngx-color-schemes.service';

export function provideColorSchemes(
  config: ColorSchemeConfig
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: ColorSchemeConfig, useValue: config },
    // create the service at startup so the saved scheme is applied
    provideEnvironmentInitializer(() => inject(NgxColorSchemesService)),
  ]);
}
