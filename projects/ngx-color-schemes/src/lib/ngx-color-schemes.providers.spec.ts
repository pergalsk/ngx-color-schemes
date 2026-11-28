import { TestBed } from '@angular/core/testing';

import { provideColorSchemes } from './ngx-color-schemes.providers';
import { ColorSchemeConfig } from './ngx-color-schemes.types';

describe('provideColorSchemes', () => {
  it('should provide ColorSchemeConfig', () => {
    const config = {
      lightSchemeClass: 'light',
      darkSchemeClass: 'dark',
      storageKey: 'scheme',
    };

    TestBed.configureTestingModule({
      providers: [provideColorSchemes(config)],
    });

    expect(TestBed.inject(ColorSchemeConfig)).toBe(config);
  });
});
