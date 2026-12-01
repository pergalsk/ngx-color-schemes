import { TestBed } from '@angular/core/testing';
import { EnvironmentProviders, Provider } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { NgxColorSchemesService } from './ngx-color-schemes.service';
import { provideColorSchemes } from './ngx-color-schemes.providers';
import {
  ColorSchemeStorage,
  MemoryColorSchemeStorage,
} from './ngx-color-schemes.storage';
import { SystemSchemeSource } from './ngx-color-schemes.system-scheme';
import {
  SCHEMES,
  Scheme,
  SystemScheme,
  UserScheme,
} from './ngx-color-schemes.types';

const STORAGE_KEY = 'color-scheme-preference';

// Fake system scheme source that tests can change.
class FakeSystemSchemeSource extends SystemSchemeSource {
  private readonly subject = new BehaviorSubject<SystemScheme>(SCHEMES.LIGHT);
  readonly change = this.subject.asObservable();

  get(): SystemScheme {
    return this.subject.value;
  }

  set(scheme: SystemScheme): void {
    this.subject.next(scheme);
  }

  get observed(): boolean {
    return this.subject.observed;
  }
}

describe('NgxColorSchemesService', () => {
  const html: HTMLElement = document.documentElement;
  let storage: MemoryColorSchemeStorage;
  let system: FakeSystemSchemeSource;

  // Creates the service with fake adapters (+ optional extra providers).
  function create(
    providers: (Provider | EnvironmentProviders)[] = []
  ): NgxColorSchemesService {
    TestBed.configureTestingModule({
      providers: [
        { provide: ColorSchemeStorage, useValue: storage },
        { provide: SystemSchemeSource, useValue: system },
        ...providers,
      ],
    });
    return TestBed.inject(NgxColorSchemesService);
  }

  beforeEach(() => {
    storage = new MemoryColorSchemeStorage();
    system = new FakeSystemSchemeSource();
  });

  afterEach(() => {
    html.classList.remove(
      'light-scheme',
      'dark-scheme',
      'unknown-class',
      'my-light',
      'my-dark'
    );
  });

  describe('default config', () => {
    let service: NgxColorSchemesService;

    beforeEach(() => (service = create()));

    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    // #5
    it('getScheme() returns system preference when user scheme is SYSTEM', () => {
      system.set(SCHEMES.DARK);
      expect(service.getScheme()).toBe(SCHEMES.DARK);
    });

    it('getScheme() returns user scheme when set', () => {
      service.setLightScheme();
      expect(service.getScheme()).toBe(SCHEMES.LIGHT);
    });

    it('getScheme() returns user scheme even if system preference differs', () => {
      system.set(SCHEMES.LIGHT);
      service.setDarkScheme();
      expect(service.getScheme()).toBe(SCHEMES.DARK);
    });

    it('getScheme() reads the stored scheme', () => {
      storage.setItem(STORAGE_KEY, 'dark-scheme');
      expect(service.getScheme()).toBe(SCHEMES.DARK);
    });

    it('getSystemPreference() follows the system source', () => {
      system.set(SCHEMES.DARK);
      expect(service.getSystemPreference()).toBe(SCHEMES.DARK);
      system.set(SCHEMES.LIGHT);
      expect(service.getSystemPreference()).toBe(SCHEMES.LIGHT);
    });

    it('setUserScheme(DARK) adds dark class and stores it', () => {
      html.classList.add('light-scheme');
      service.setUserScheme(SCHEMES.DARK);
      expect(html.classList.contains('dark-scheme')).toBeTrue();
      expect(html.classList.contains('light-scheme')).toBeFalse();
      expect(storage.getItem(STORAGE_KEY)).toBe(SCHEMES.DARK);
    });

    it('setUserScheme(LIGHT) adds light class and stores it', () => {
      html.classList.add('dark-scheme');
      service.setUserScheme(SCHEMES.LIGHT);
      expect(html.classList.contains('light-scheme')).toBeTrue();
      expect(html.classList.contains('dark-scheme')).toBeFalse();
      expect(storage.getItem(STORAGE_KEY)).toBe(SCHEMES.LIGHT);
    });

    it('setUserScheme(SYSTEM) removes classes and stored value', () => {
      service.setDarkScheme();
      service.setUserScheme(SCHEMES.SYSTEM);
      expect(html.classList.contains('dark-scheme')).toBeFalse();
      expect(html.classList.contains('light-scheme')).toBeFalse();
      expect(storage.getItem(STORAGE_KEY)).toBeNull();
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
      storage.setItem(STORAGE_KEY, 'unknown-class');
      service.setPreferredScheme();
      expect(html.classList.contains('unknown-class')).toBeFalse();
    });

    it('setPreferredScheme() applies stored class and removes the other one', () => {
      html.classList.add('light-scheme');
      storage.setItem(STORAGE_KEY, 'dark-scheme');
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

    it('still applies class and emits when storage does not persist', () => {
      spyOn(storage, 'setItem'); // storage that saves nothing
      const values: UserScheme[] = [];
      const sub = service.userSchemeChange.subscribe((s) => values.push(s));

      service.setDarkScheme();
      sub.unsubscribe();

      expect(html.classList.contains('dark-scheme')).toBeTrue();
      expect(values).toEqual([SCHEMES.SYSTEM, SCHEMES.DARK]);
    });

    it('systemSchemeChange emits initial value and system changes', () => {
      const values: SystemScheme[] = [];
      const sub = service.systemSchemeChange.subscribe((s) => values.push(s));

      system.set(SCHEMES.DARK);
      system.set(SCHEMES.DARK); // no duplicate
      system.set(SCHEMES.LIGHT);

      expect(values).toEqual([SCHEMES.LIGHT, SCHEMES.DARK, SCHEMES.LIGHT]);
      sub.unsubscribe();
      expect(system.observed).toBeFalse();
    });
  });

  // #21
  describe('startup and stored value', () => {
    it('applies saved scheme when created', () => {
      html.classList.add('light-scheme');
      storage.setItem(STORAGE_KEY, SCHEMES.DARK);
      create();
      expect(html.classList.contains('dark-scheme')).toBeTrue();
      expect(html.classList.contains('light-scheme')).toBeFalse();
    });

    it('leaves classes alone when nothing is saved', () => {
      html.classList.add('light-scheme');
      create();
      expect(html.classList.contains('light-scheme')).toBeTrue();
    });

    it('reads old class-name value and rewrites it as scheme', () => {
      storage.setItem(STORAGE_KEY, 'dark-scheme');
      const service: NgxColorSchemesService = create();
      expect(html.classList.contains('dark-scheme')).toBeTrue();
      expect(service.getScheme()).toBe(SCHEMES.DARK);
      expect(storage.getItem(STORAGE_KEY)).toBe(SCHEMES.DARK);
    });

    it('rewrites old custom class-name value', () => {
      storage.setItem('my-key', 'my-light');
      create([
        provideColorSchemes({
          lightSchemeClass: 'my-light',
          darkSchemeClass: 'my-dark',
          storageKey: 'my-key',
        }),
      ]);
      expect(html.classList.contains('my-light')).toBeTrue();
      expect(storage.getItem('my-key')).toBe(SCHEMES.LIGHT);
    });

    it('keeps saved choice when class names change in config', () => {
      storage.setItem(STORAGE_KEY, SCHEMES.DARK);
      create([
        provideColorSchemes({
          lightSchemeClass: 'my-light',
          darkSchemeClass: 'my-dark',
        }),
      ]);
      expect(html.classList.contains('my-dark')).toBeTrue();
    });

    it('treats unknown stored value as SYSTEM and keeps it', () => {
      storage.setItem(STORAGE_KEY, 'unknown-class');
      system.set(SCHEMES.DARK);
      const service: NgxColorSchemesService = create();
      expect(service.getScheme()).toBe(SCHEMES.DARK);
      expect(storage.getItem(STORAGE_KEY)).toBe('unknown-class');
    });
  });

  it('userSchemeChange emits stored scheme first, then changes without duplicates', () => {
    storage.setItem(STORAGE_KEY, SCHEMES.LIGHT);
    const service: NgxColorSchemesService = create();
    const values: UserScheme[] = [];
    const sub = service.userSchemeChange.subscribe((s) => values.push(s));

    service.setDarkScheme();
    service.setDarkScheme();
    service.setSystemScheme();
    sub.unsubscribe();

    expect(values).toEqual([SCHEMES.LIGHT, SCHEMES.DARK, SCHEMES.SYSTEM]);
  });

  describe('schemeChange', () => {
    let service: NgxColorSchemesService;
    let values: Scheme[];
    let unsubscribe: () => void;

    function setup(dark: boolean, stored?: string): void {
      if (stored) {
        storage.setItem(STORAGE_KEY, stored);
      }
      system.set(dark ? SCHEMES.DARK : SCHEMES.LIGHT);
      service = create();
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
      system.set(SCHEMES.DARK);
      system.set(SCHEMES.LIGHT);
      expect(values).toEqual([SCHEMES.DARK, SCHEMES.LIGHT]);
    });

    it('system change is ignored when user scheme is set', () => {
      setup(false, 'light-scheme');
      system.set(SCHEMES.DARK);
      expect(values).toEqual([]);
    });

    it('follows system again after switching back to SYSTEM', () => {
      setup(false, 'light-scheme');
      system.set(SCHEMES.DARK);
      service.setSystemScheme();
      system.set(SCHEMES.LIGHT);
      expect(values).toEqual([SCHEMES.DARK, SCHEMES.LIGHT]);
    });

    it('never emits SYSTEM', () => {
      setup(false);
      service.setLightScheme();
      service.setDarkScheme();
      service.setSystemScheme();
      system.set(SCHEMES.DARK);
      service.setSystemScheme();
      expect(values).not.toContain(SCHEMES.SYSTEM);
    });
  });

  describe('custom config', () => {
    const KEY = 'my-scheme';
    let service: NgxColorSchemesService;

    beforeEach(() => {
      service = create([
        provideColorSchemes({
          lightSchemeClass: 'my-light',
          darkSchemeClass: 'my-dark',
          storageKey: KEY,
        }),
      ]);
    });

    it('uses custom classes and storage key', () => {
      service.setDarkScheme();
      expect(html.classList.contains('my-dark')).toBeTrue();
      expect(html.classList.contains('dark-scheme')).toBeFalse();
      expect(storage.getItem(KEY)).toBe(SCHEMES.DARK);
      expect(storage.getItem(STORAGE_KEY)).toBeNull();

      service.setLightScheme();
      expect(html.classList.contains('my-light')).toBeTrue();
      expect(html.classList.contains('my-dark')).toBeFalse();
      expect(storage.getItem(KEY)).toBe(SCHEMES.LIGHT);
    });

    it('reads stored custom class from custom key', () => {
      storage.setItem(KEY, 'my-dark');
      expect(service.getScheme()).toBe(SCHEMES.DARK);
      service.setPreferredScheme();
      expect(html.classList.contains('my-dark')).toBeTrue();
    });

    it('treats default class name as unknown', () => {
      storage.setItem(KEY, 'dark-scheme');
      system.set(SCHEMES.LIGHT);
      expect(service.getScheme()).toBe(SCHEMES.LIGHT);
    });
  });

  // #23
  describe('partial config', () => {
    it('uses the given class and default for the other one', () => {
      const service: NgxColorSchemesService = create([
        provideColorSchemes({ lightSchemeClass: 'my-light' }),
      ]);
      service.setLightScheme();
      expect(html.classList.contains('my-light')).toBeTrue();
      expect(html.classList.contains('light-scheme')).toBeFalse();
      service.setDarkScheme();
      expect(html.classList.contains('dark-scheme')).toBeTrue();
      expect(html.classList.contains('my-light')).toBeFalse();
      expect(storage.getItem(STORAGE_KEY)).toBe(SCHEMES.DARK);
    });

    it('uses only storageKey and default classes', () => {
      const service: NgxColorSchemesService = create([
        provideColorSchemes({ storageKey: 'my-key' }),
      ]);
      service.setDarkScheme();
      expect(html.classList.contains('dark-scheme')).toBeTrue();
      expect(storage.getItem('my-key')).toBe(SCHEMES.DARK);
      expect(storage.getItem(STORAGE_KEY)).toBeNull();
    });
  });
});
