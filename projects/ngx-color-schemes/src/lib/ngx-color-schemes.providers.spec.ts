import { TestBed } from '@angular/core/testing';
import { EnvironmentProviders, Provider } from '@angular/core';

import { provideColorSchemes } from './ngx-color-schemes.providers';
import { NgxColorSchemesModule } from './ngx-color-schemes.module';
import {
  ColorSchemeStorage,
  MemoryColorSchemeStorage,
} from './ngx-color-schemes.storage';
import { ColorSchemeConfig, SCHEMES } from './ngx-color-schemes.types';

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

// #21
describe('saved scheme on startup', () => {
  const html: HTMLElement = document.documentElement;
  const config = { lightSchemeClass: 'my-light', darkSchemeClass: 'my-dark' };

  // Starts the injector without injecting the service directly.
  function start(setup: Provider | EnvironmentProviders): void {
    const storage = new MemoryColorSchemeStorage();
    storage.setItem('color-scheme-preference', SCHEMES.DARK);
    TestBed.configureTestingModule({
      providers: [{ provide: ColorSchemeStorage, useValue: storage }, setup],
    });
    TestBed.inject(ColorSchemeConfig);
  }

  afterEach(() => html.classList.remove('my-light', 'my-dark'));

  it('is applied with provideColorSchemes()', () => {
    start(provideColorSchemes(config));
    expect(html.classList.contains('my-dark')).toBeTrue();
  });

  it('is applied with NgxColorSchemesModule.forRoot()', () => {
    TestBed.configureTestingModule({
      imports: [NgxColorSchemesModule.forRoot(config)],
    });
    start([]);
    expect(html.classList.contains('my-dark')).toBeTrue();
  });
});
