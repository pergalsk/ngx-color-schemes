// @angular/core v20: DOCUMENT moved from @angular/common to @angular/core
import { Injectable, DOCUMENT, inject } from '@angular/core';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { distinctUntilChanged, map, skip } from 'rxjs/operators';
import {
  ColorSchemeClasses,
  ColorSchemeConfig,
  SCHEMES,
  Scheme,
  SystemScheme,
  UserScheme,
} from './ngx-color-schemes.types';
import { resolveScheme } from './ngx-color-schemes.resolve';
import { ColorSchemeStorage } from './ngx-color-schemes.storage';
import { SystemSchemeSource } from './ngx-color-schemes.system-scheme';

@Injectable({ providedIn: 'root' })
export class NgxColorSchemesService {
  public readonly systemSchemeChange: Observable<SystemScheme>;
  public readonly userSchemeChange: Observable<UserScheme>;
  public readonly schemeChange: Observable<Scheme>;

  private readonly userSchemeSubject;

  private readonly document: Document = inject(DOCUMENT);

  // browser access (SSR safe defaults are picked by the adapters)
  private readonly storage: ColorSchemeStorage = inject(ColorSchemeStorage);
  private readonly systemSource: SystemSchemeSource =
    inject(SystemSchemeSource);

  private readonly storageKey: string = 'color-scheme-preference';

  private readonly schemeClasses: ColorSchemeClasses = {
    lightSchemeClass: 'light-scheme',
    darkSchemeClass: 'dark-scheme',
  };

  constructor() {
    const config: ColorSchemeConfig | null = inject(ColorSchemeConfig, {
      optional: true,
    });
    // partial config: missing values keep the defaults
    this.schemeClasses = {
      lightSchemeClass:
        config?.lightSchemeClass || this.schemeClasses.lightSchemeClass,
      darkSchemeClass:
        config?.darkSchemeClass || this.schemeClasses.darkSchemeClass,
    };
    if (config?.storageKey) {
      this.storageKey = config.storageKey;
    }

    this.systemSchemeChange = this.systemSource.change.pipe(
      distinctUntilChanged()
    );

    this.userSchemeSubject = new BehaviorSubject<UserScheme>(
      this.loadUserScheme()
    );
    this.userSchemeChange = this.userSchemeSubject.pipe(distinctUntilChanged());

    this.schemeChange = combineLatest([
      this.systemSchemeChange,
      this.userSchemeChange,
    ]).pipe(
      map(([system, user]: [SystemScheme, UserScheme]) =>
        resolveScheme(user, system)
      ),
      distinctUntilChanged(),
      skip(1) // no emit on subscribe, only when the effective scheme changes
    );

    this.applySavedScheme(); // startup: no need to call setPreferredScheme()
  }

  getScheme(): SystemScheme | UserScheme {
    return resolveScheme(this.loadUserScheme(), this.getSystemPreference());
  }

  setLightScheme(): void {
    this.setUserScheme(SCHEMES.LIGHT);
  }

  setDarkScheme(): void {
    this.setUserScheme(SCHEMES.DARK);
  }

  setSystemScheme(): void {
    this.setUserScheme(SCHEMES.SYSTEM);
  }

  /**
   * @deprecated The saved scheme is now applied automatically at startup.
   * Calling it is still safe (it applies the saved scheme again).
   */
  setPreferredScheme(): void {
    this.applySavedScheme();
  }

  getSystemPreference(): SystemScheme {
    return this.systemSource.get();
  }

  setUserScheme(scheme: UserScheme): void {
    this.applyScheme(scheme);
    this.storeUserScheme(scheme);
    this.userSchemeSubject.next(scheme);
  }

  private get classList(): string[] {
    return Object.values(this.schemeClasses);
  }

  private getClassName(scheme: UserScheme): string | null {
    if (scheme === SCHEMES.LIGHT) {
      return this.schemeClasses.lightSchemeClass;
    }
    if (scheme === SCHEMES.DARK) {
      return this.schemeClasses.darkSchemeClass;
    }
    return null;
  }

  // The only place that swaps scheme classes on <html>.
  private applyScheme(scheme: UserScheme): void {
    const html: HTMLElement | undefined = this.document?.documentElement;
    if (!html) {
      return;
    }
    const className: string | null = this.getClassName(scheme);
    html.classList.remove(...this.classList);
    if (className) {
      html.classList.add(className);
    }
  }

  // Nothing saved (SYSTEM) = leave <html> classes as they are.
  private applySavedScheme(): void {
    const scheme: UserScheme = this.loadUserScheme();
    if (scheme !== SCHEMES.SYSTEM) {
      this.applyScheme(scheme);
    }
  }

  private loadUserScheme(): UserScheme {
    const value: string | null = this.storage.getItem(this.storageKey);
    if (value === SCHEMES.LIGHT || value === SCHEMES.DARK) {
      return value;
    }
    // old versions saved the class name: read it and save the scheme instead
    const scheme: UserScheme =
      value === this.schemeClasses.lightSchemeClass
        ? SCHEMES.LIGHT
        : value === this.schemeClasses.darkSchemeClass
          ? SCHEMES.DARK
          : SCHEMES.SYSTEM;
    if (scheme !== SCHEMES.SYSTEM) {
      this.storeUserScheme(scheme);
    }
    return scheme;
  }

  private storeUserScheme(scheme: UserScheme): void {
    if (scheme === SCHEMES.SYSTEM) {
      this.storage.removeItem(this.storageKey);
      return;
    }
    this.storage.setItem(this.storageKey, scheme);
  }
}
