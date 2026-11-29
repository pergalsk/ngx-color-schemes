import { TestBed } from '@angular/core/testing';
import {
  EnvironmentProviders,
  ModuleWithProviders,
  Provider,
} from '@angular/core';

import { provideColorSchemes } from './ngx-color-schemes.providers';
import { NgxColorSchemesModule } from './ngx-color-schemes.module';
import {
  ColorSchemeStorage,
  MemoryColorSchemeStorage,
} from './ngx-color-schemes.storage';
import { NgxColorSchemesService } from './ngx-color-schemes.service';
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

// #23
describe('partial config', () => {
  const html: HTMLElement = document.documentElement;
  let storage: MemoryColorSchemeStorage;

  function setDark(setup: {
    providers?: (Provider | EnvironmentProviders)[];
    imports?: ModuleWithProviders<NgxColorSchemesModule>[];
  }): void {
    storage = new MemoryColorSchemeStorage();
    TestBed.configureTestingModule({
      imports: setup.imports,
      providers: [
        { provide: ColorSchemeStorage, useValue: storage },
        ...(setup.providers ?? []),
      ],
    });
    TestBed.inject(NgxColorSchemesService).setDarkScheme();
  }

  afterEach(() => html.classList.remove('my-dark', 'dark-scheme'));

  it('merges with defaults via provideColorSchemes()', () => {
    setDark({ providers: [provideColorSchemes({ darkSchemeClass: 'my-dark' })] });
    expect(html.classList.contains('my-dark')).toBeTrue();
    expect(storage.getItem('color-scheme-preference')).toBe(SCHEMES.DARK);
  });

  it('merges with defaults via NgxColorSchemesModule.forRoot()', () => {
    setDark({
      imports: [NgxColorSchemesModule.forRoot({ darkSchemeClass: 'my-dark' })],
    });
    expect(html.classList.contains('my-dark')).toBeTrue();
    expect(storage.getItem('color-scheme-preference')).toBe(SCHEMES.DARK);
  });

  it('uses only storageKey via forRoot()', () => {
    setDark({ imports: [NgxColorSchemesModule.forRoot({ storageKey: 'k' })] });
    expect(html.classList.contains('dark-scheme')).toBeTrue();
    expect(storage.getItem('k')).toBe(SCHEMES.DARK);
  });
});
