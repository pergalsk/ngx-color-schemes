import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';

import { NgxColorSchemesService } from './ngx-color-schemes.service';
import { provideColorSchemes } from './ngx-color-schemes.providers';
import {
  SCHEMES,
  Scheme,
  SystemScheme,
  UserScheme,
} from './ngx-color-schemes.types';

const STORAGE_KEY = 'color-scheme-preference';

interface MediaQueryMock {
  mql: MediaQueryList;
  listeners: ((event: MediaQueryListEvent) => void)[];
  change(matches: boolean): void;
}

// Fake MediaQueryList for '(prefers-color-scheme: dark)'.
function mockMatchMedia(dark: boolean): MediaQueryMock {
  const listeners: ((event: MediaQueryListEvent) => void)[] = [];
  const mql = {
    matches: dark,
    media: '(prefers-color-scheme: dark)',
    addEventListener: (_: string, fn: (event: MediaQueryListEvent) => void) =>
      listeners.push(fn),
    removeEventListener: (
      _: string,
      fn: (event: MediaQueryListEvent) => void
    ) => {
      const index: number = listeners.indexOf(fn);
      index > -1 && listeners.splice(index, 1);
    },
  } as unknown as MediaQueryList;

  spyOn(window, 'matchMedia').and.returnValue(mql);

  return {
    mql,
    listeners,
    change(matches: boolean): void {
      (mql as { matches: boolean }).matches = matches;
      [...listeners].forEach((fn) =>
        fn({ matches } as MediaQueryListEvent)
      );
    },
  };
}

describe('NgxColorSchemesService', () => {
  let service: NgxColorSchemesService;
  const html: HTMLElement = document.documentElement;

  beforeEach(() => {
    localStorage.removeItem(STORAGE_KEY);
    html.classList.remove('light-scheme', 'dark-scheme', 'unknown-class');
    TestBed.configureTestingModule({});
    service = TestBed.inject(NgxColorSchemesService);
  });

  afterEach(() => {
    localStorage.removeItem(STORAGE_KEY);
    html.classList.remove('light-scheme', 'dark-scheme', 'unknown-class');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // #5
  it('getScheme() returns system preference when user scheme is SYSTEM', () => {
    spyOn(service, 'getSystemPreference').and.returnValue(SCHEMES.DARK);
    expect(service.getScheme()).toBe(SCHEMES.DARK);
  });

  it('getScheme() returns user scheme when set', () => {
    service.setLightScheme();
    expect(service.getScheme()).toBe(SCHEMES.LIGHT);
  });

  it('getScheme() returns user scheme even if system preference differs', () => {
    spyOn(service, 'getSystemPreference').and.returnValue(SCHEMES.LIGHT);
    service.setDarkScheme();
    expect(service.getScheme()).toBe(SCHEMES.DARK);
  });

  it('getScheme() reads the scheme stored in localStorage', () => {
    localStorage.setItem(STORAGE_KEY, 'dark-scheme');
    expect(service.getScheme()).toBe(SCHEMES.DARK);
  });

  it('setUserScheme(DARK) adds dark class and stores it', () => {
    html.classList.add('light-scheme');
    service.setUserScheme(SCHEMES.DARK);
    expect(html.classList.contains('dark-scheme')).toBeTrue();
    expect(html.classList.contains('light-scheme')).toBeFalse();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark-scheme');
  });

  it('setUserScheme(LIGHT) adds light class and stores it', () => {
    html.classList.add('dark-scheme');
    service.setUserScheme(SCHEMES.LIGHT);
    expect(html.classList.contains('light-scheme')).toBeTrue();
    expect(html.classList.contains('dark-scheme')).toBeFalse();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light-scheme');
  });

  it('setUserScheme(SYSTEM) removes classes and stored value', () => {
    service.setDarkScheme();
    service.setUserScheme(SCHEMES.SYSTEM);
    expect(html.classList.contains('dark-scheme')).toBeFalse();
    expect(html.classList.contains('light-scheme')).toBeFalse();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('setLightScheme/setDarkScheme/setSystemScheme call setUserScheme', () => {
    const spy = spyOn(service, 'setUserScheme').and.callThrough();
    service.setLightScheme();
    service.setDarkScheme();
    service.setSystemScheme();
    expect(spy.calls.allArgs()).toEqual([
      [SCHEMES.LIGHT],
      [SCHEMES.DARK],
      [SCHEMES.SYSTEM],
    ]);
  });

  // #11
  it('setPreferredScheme() ignores unknown stored class', () => {
    localStorage.setItem(STORAGE_KEY, 'unknown-class');
    service.setPreferredScheme();
    expect(html.classList.contains('unknown-class')).toBeFalse();
  });

  it('setPreferredScheme() applies stored class and removes the other one', () => {
    html.classList.add('light-scheme');
    localStorage.setItem(STORAGE_KEY, 'dark-scheme');
    service.setPreferredScheme();
    expect(html.classList.contains('dark-scheme')).toBeTrue();
    expect(html.classList.contains('light-scheme')).toBeFalse();
  });

  it('setPreferredScheme() does nothing when nothing is stored', () => {
    html.classList.add('light-scheme');
    service.setPreferredScheme();
    expect(html.classList.contains('light-scheme')).toBeTrue();
    expect(html.classList.contains('dark-scheme')).toBeFalse();
  });

  it('userSchemeChange emits stored scheme first, then changes without duplicates', () => {
    localStorage.setItem(STORAGE_KEY, 'light-scheme');
    const fresh: NgxColorSchemesService = TestBed.runInInjectionContext(
      () => new NgxColorSchemesService(document)
    );
    const values: UserScheme[] = [];
    const sub = fresh.userSchemeChange.subscribe((s) => values.push(s));

    fresh.setDarkScheme();
    fresh.setDarkScheme();
    fresh.setSystemScheme();
    sub.unsubscribe();

    expect(values).toEqual([SCHEMES.LIGHT, SCHEMES.DARK, SCHEMES.SYSTEM]);
  });

  // #12
  it('does not throw when localStorage throws', () => {
    const spies: jasmine.Spy[] = [
      spyOn(Storage.prototype, 'getItem').and.throwError('blocked'),
      spyOn(Storage.prototype, 'setItem').and.throwError('blocked'),
      spyOn(Storage.prototype, 'removeItem').and.throwError('blocked'),
    ];

    expect(() => service.setDarkScheme()).not.toThrow();
    expect(() => service.setSystemScheme()).not.toThrow();
    expect(() => service.setPreferredScheme()).not.toThrow();
    expect(service.getScheme()).toBe(service.getSystemPreference());

    spies.forEach((spy) => spy.and.callThrough()); // allow afterEach cleanup
  });

  it('still applies class and emits when localStorage throws', () => {
    const spies: jasmine.Spy[] = [
      spyOn(Storage.prototype, 'getItem').and.throwError('blocked'),
      spyOn(Storage.prototype, 'setItem').and.throwError('blocked'),
    ];
    const values: UserScheme[] = [];
    const sub = service.userSchemeChange.subscribe((s) => values.push(s));

    service.setDarkScheme();
    sub.unsubscribe();

    expect(html.classList.contains('dark-scheme')).toBeTrue();
    expect(values).toEqual([SCHEMES.SYSTEM, SCHEMES.DARK]);

    spies.forEach((spy) => spy.and.callThrough()); // allow afterEach cleanup
  });
});

describe('NgxColorSchemesService with mocked system preference', () => {
  const html: HTMLElement = document.documentElement;

  beforeEach(() => {
    localStorage.removeItem(STORAGE_KEY);
    html.classList.remove('light-scheme', 'dark-scheme');
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.removeItem(STORAGE_KEY);
    html.classList.remove('light-scheme', 'dark-scheme');
  });

  it('getSystemPreference() follows matchMedia', () => {
    const media: MediaQueryMock = mockMatchMedia(true);
    const service: NgxColorSchemesService = TestBed.inject(
      NgxColorSchemesService
    );
    expect(service.getSystemPreference()).toBe(SCHEMES.DARK);
    media.change(false);
    expect(service.getSystemPreference()).toBe(SCHEMES.LIGHT);
  });

  it('getScheme() returns system preference DARK for SYSTEM user scheme', () => {
    mockMatchMedia(true);
    const service: NgxColorSchemesService = TestBed.inject(
      NgxColorSchemesService
    );
    expect(service.getScheme()).toBe(SCHEMES.DARK);
  });

  it('systemSchemeChange emits initial value and system changes', () => {
    const media: MediaQueryMock = mockMatchMedia(false);
    const service: NgxColorSchemesService = TestBed.inject(
      NgxColorSchemesService
    );
    const values: SystemScheme[] = [];
    const sub = service.systemSchemeChange.subscribe((s) => values.push(s));

    media.change(true);
    media.change(true); // no duplicate
    media.change(false);

    expect(values).toEqual([SCHEMES.LIGHT, SCHEMES.DARK, SCHEMES.LIGHT]);
    sub.unsubscribe();
    expect(media.listeners.length).toBe(0);
  });

  describe('schemeChange', () => {
    let media: MediaQueryMock;
    let service: NgxColorSchemesService;
    let values: Scheme[];
    let unsubscribe: () => void;

    function setup(dark: boolean, stored?: string): void {
      stored && localStorage.setItem(STORAGE_KEY, stored);
      media = mockMatchMedia(dark);
      service = TestBed.inject(NgxColorSchemesService);
      values = [];
      const sub = service.schemeChange.subscribe((s) => values.push(s));
      unsubscribe = () => sub.unsubscribe();
    }

    afterEach(() => unsubscribe());

    it('does not emit on subscribe', () => {
      setup(false);
      expect(values).toEqual([]);
    });

    it('SYSTEM(light) -> DARK emits DARK', () => {
      setup(false);
      service.setDarkScheme();
      expect(values).toEqual([SCHEMES.DARK]);
    });

    it('SYSTEM(light) -> LIGHT emits nothing (no visible change)', () => {
      setup(false);
      service.setLightScheme();
      expect(values).toEqual([]);
    });

    it('SYSTEM(dark) -> LIGHT emits LIGHT', () => {
      setup(true);
      service.setLightScheme();
      expect(values).toEqual([SCHEMES.LIGHT]);
    });

    it('LIGHT -> DARK -> LIGHT emits each change', () => {
      setup(false, 'light-scheme');
      service.setDarkScheme();
      service.setLightScheme();
      expect(values).toEqual([SCHEMES.DARK, SCHEMES.LIGHT]);
    });

    it('DARK -> SYSTEM(light) emits LIGHT', () => {
      setup(false, 'dark-scheme');
      service.setSystemScheme();
      expect(values).toEqual([SCHEMES.LIGHT]);
    });

    it('LIGHT -> SYSTEM(light) emits nothing', () => {
      setup(false, 'light-scheme');
      service.setSystemScheme();
      expect(values).toEqual([]);
    });

    it('same user scheme twice emits once', () => {
      setup(false);
      service.setDarkScheme();
      service.setDarkScheme();
      expect(values).toEqual([SCHEMES.DARK]);
    });

    it('system change emits when user scheme is SYSTEM', () => {
      setup(false);
      media.change(true);
      media.change(false);
      expect(values).toEqual([SCHEMES.DARK, SCHEMES.LIGHT]);
    });

    it('system change is ignored when user scheme is set', () => {
      setup(false, 'light-scheme');
      media.change(true);
      expect(values).toEqual([]);
    });

    it('follows system again after switching back to SYSTEM', () => {
      setup(false, 'light-scheme');
      media.change(true);
      service.setSystemScheme();
      media.change(false);
      expect(values).toEqual([SCHEMES.DARK, SCHEMES.LIGHT]);
    });

    it('never emits SYSTEM', () => {
      setup(false);
      service.setLightScheme();
      service.setDarkScheme();
      service.setSystemScheme();
      media.change(true);
      service.setSystemScheme();
      expect(values).not.toContain(SCHEMES.SYSTEM);
    });
  });
});

describe('NgxColorSchemesService with custom config', () => {
  const html: HTMLElement = document.documentElement;
  const KEY = 'my-scheme';
  let service: NgxColorSchemesService;

  beforeEach(() => {
    localStorage.removeItem(KEY);
    localStorage.removeItem(STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [
        provideColorSchemes({
          lightSchemeClass: 'my-light',
          darkSchemeClass: 'my-dark',
          storageKey: KEY,
        }),
      ],
    });
    service = TestBed.inject(NgxColorSchemesService);
  });

  afterEach(() => {
    localStorage.removeItem(KEY);
    localStorage.removeItem(STORAGE_KEY);
    html.classList.remove('my-light', 'my-dark', 'light-scheme', 'dark-scheme');
  });

  it('uses custom classes and storage key', () => {
    service.setDarkScheme();
    expect(html.classList.contains('my-dark')).toBeTrue();
    expect(html.classList.contains('dark-scheme')).toBeFalse();
    expect(localStorage.getItem(KEY)).toBe('my-dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

    service.setLightScheme();
    expect(html.classList.contains('my-light')).toBeTrue();
    expect(html.classList.contains('my-dark')).toBeFalse();
    expect(localStorage.getItem(KEY)).toBe('my-light');
  });

  it('reads stored custom class from custom key', () => {
    localStorage.setItem(KEY, 'my-dark');
    expect(service.getScheme()).toBe(SCHEMES.DARK);
    service.setPreferredScheme();
    expect(html.classList.contains('my-dark')).toBeTrue();
  });

  it('treats default class name as unknown', () => {
    localStorage.setItem(KEY, 'dark-scheme');
    spyOn(service, 'getSystemPreference').and.returnValue(SCHEMES.LIGHT);
    expect(service.getScheme()).toBe(SCHEMES.LIGHT);
  });
});

describe('NgxColorSchemesService with partial config', () => {
  const html: HTMLElement = document.documentElement;

  afterEach(() => {
    localStorage.removeItem(STORAGE_KEY);
    html.classList.remove('my-light', 'light-scheme', 'dark-scheme');
  });

  it('keeps default classes when only one class is given', () => {
    TestBed.configureTestingModule({
      providers: [
        provideColorSchemes({
          lightSchemeClass: 'my-light',
        } as unknown as { lightSchemeClass: string; darkSchemeClass: string }),
      ],
    });
    const service: NgxColorSchemesService = TestBed.inject(
      NgxColorSchemesService
    );
    service.setLightScheme();
    expect(html.classList.contains('light-scheme')).toBeTrue();
    expect(html.classList.contains('my-light')).toBeFalse();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light-scheme');
  });
});

// #7
describe('NgxColorSchemesService on server', () => {
  let service: NgxColorSchemesService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    service = TestBed.inject(NgxColorSchemesService);
  });

  afterEach(() => {
    document.documentElement.classList.remove('light-scheme', 'dark-scheme');
  });

  it('uses safe defaults and does not touch browser APIs', () => {
    const matchMedia = spyOn(window, 'matchMedia').and.callThrough();
    const getItem = spyOn(Storage.prototype, 'getItem').and.callThrough();

    expect(service.getSystemPreference()).toBe(SCHEMES.LIGHT);
    expect(service.getScheme()).toBe(SCHEMES.LIGHT);
    expect(() => service.setPreferredScheme()).not.toThrow();
    expect(() => service.setDarkScheme()).not.toThrow();
    expect(matchMedia).not.toHaveBeenCalled();
    expect(getItem).not.toHaveBeenCalled();
  });

  it('systemSchemeChange emits LIGHT', () => {
    let value: SystemScheme | undefined;
    service.systemSchemeChange.subscribe((s) => (value = s)).unsubscribe();
    expect(value).toBe(SCHEMES.LIGHT);
  });

  it('setUserScheme() does not write storage but still emits', () => {
    const setItem = spyOn(Storage.prototype, 'setItem').and.callThrough();
    const removeItem = spyOn(Storage.prototype, 'removeItem').and.callThrough();
    const values: UserScheme[] = [];
    const sub = service.userSchemeChange.subscribe((s) => values.push(s));

    service.setDarkScheme();
    service.setSystemScheme();
    sub.unsubscribe();

    expect(setItem).not.toHaveBeenCalled();
    expect(removeItem).not.toHaveBeenCalled();
    expect(values).toEqual([SCHEMES.SYSTEM, SCHEMES.DARK, SCHEMES.SYSTEM]);
  });
});
