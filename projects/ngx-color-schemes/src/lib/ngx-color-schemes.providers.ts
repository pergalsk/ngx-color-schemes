import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { ColorSchemeConfig } from './ngx-color-schemes.types';

export function provideColorSchemes(
  config: ColorSchemeConfig
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: ColorSchemeConfig, useValue: config },
  ]);
}
