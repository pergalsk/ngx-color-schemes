// @angular/core v20: DOCUMENT moved from @angular/common to @angular/core
import { Injectable, Inject, Optional, DOCUMENT, inject } from '@angular/core';
import { Observable, Subject, BehaviorSubject, combineLatest } from 'rxjs';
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

  // browser access (SSR safe defaults are picked by the adapters)
  private readonly storage: ColorSchemeStorage = inject(ColorSchemeStorage);
  private readonly systemSource: SystemSchemeSource =
    inject(SystemSchemeSource);

  private readonly storageKey: string = 'color-scheme-preference';

  private readonly schemeClasses: ColorSchemeClasses = {
    lightSchemeClass: 'light-scheme',
    darkSchemeClass: 'dark-scheme',
  };

  constructor(
    @Inject(DOCUMENT) private document: Document,
    @Optional() config?: ColorSchemeConfig
  ) {
    if (config?.lightSchemeClass && config?.darkSchemeClass) {
      this.schemeClasses = {
        lightSchemeClass: config.lightSchemeClass,
        darkSchemeClass: config.darkSchemeClass,
      };
    }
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

  // Usage: Use this method for application scheme initialization
  // in root app component ngOnInit or ngAfterViewInit.
  setPreferredScheme(): void {
    // only known scheme classes are applied (unknown stored value = SYSTEM)
    const className: string | null = this.getClassName(this.loadUserScheme());
    if (className == null || !this.document?.documentElement) {
      return;
    }
    this.document.documentElement.classList.remove(...this.classList);
    this.document.documentElement.classList.add(className);
  }

  getSystemPreference(): SystemScheme {
    return this.systemSource.get();
  }

  setUserScheme(scheme: UserScheme): void {
    const className: string | null = this.getClassName(scheme);
    if (this.document?.documentElement) {
      this.document.documentElement.classList.remove(...this.classList);
      className && this.document.documentElement.classList.add(className);
    }
    this.storeUserScheme(className);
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

  private getSchemeName(className?: string | null): UserScheme {
    if (className === this.schemeClasses.lightSchemeClass) {
      return SCHEMES.LIGHT;
    }
    if (className === this.schemeClasses.darkSchemeClass) {
      return SCHEMES.DARK;
    }
    return SCHEMES.SYSTEM;
  }

  private loadUserScheme(): UserScheme {
    return this.getSchemeName(this.storage.getItem(this.storageKey));
  }

  private storeUserScheme(scheme?: string | null): void {
    if (!scheme) {
      this.storage.removeItem(this.storageKey);
      return;
    }
    if (!this.classList.includes(scheme)) {
      return;
    }
    this.storage.setItem(this.storageKey, scheme);
  }
}
