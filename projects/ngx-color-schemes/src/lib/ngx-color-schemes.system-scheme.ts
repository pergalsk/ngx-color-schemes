import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of } from 'rxjs';
import { SCHEMES, SystemScheme } from './ngx-color-schemes.types';

// Source of the OS / browser scheme.
// Default: matchMedia in the browser, fixed LIGHT on the server.
@Injectable({
  providedIn: 'root',
  useFactory: (): SystemSchemeSource =>
    isPlatformBrowser(inject(PLATFORM_ID)) &&
    typeof window.matchMedia === 'function'
      ? new MediaQuerySystemSchemeSource()
      : new FixedSystemSchemeSource(),
})
export abstract class SystemSchemeSource {
  // Emits the current scheme on subscribe, then each change.
  abstract readonly change: Observable<SystemScheme>;
  abstract get(): SystemScheme;
}

// window.matchMedia('(prefers-color-scheme: dark)') version.
export class MediaQuerySystemSchemeSource extends SystemSchemeSource {
  private readonly query: string = '(prefers-color-scheme: dark)';

  readonly change: Observable<SystemScheme> = new Observable<SystemScheme>(
    (observer) => {
      observer.next(this.get()); // initial emit

      const mql: MediaQueryList = window.matchMedia(this.query);
      const handleChange = (event: MediaQueryListEvent): void =>
        observer.next(event.matches ? SCHEMES.DARK : SCHEMES.LIGHT);
      mql.addEventListener('change', handleChange);

      return () => mql.removeEventListener('change', handleChange);
    }
  );

  get(): SystemScheme {
    return window.matchMedia(this.query).matches ? SCHEMES.DARK : SCHEMES.LIGHT;
  }
}

// Fixed scheme version (server, tests).
export class FixedSystemSchemeSource extends SystemSchemeSource {
  readonly change: Observable<SystemScheme>;

  constructor(private readonly scheme: SystemScheme = SCHEMES.LIGHT) {
    super();
    this.change = of(scheme);
  }

  get(): SystemScheme {
    return this.scheme;
  }
}
