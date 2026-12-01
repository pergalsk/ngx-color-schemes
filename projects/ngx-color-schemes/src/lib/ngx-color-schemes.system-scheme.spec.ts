import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';

import {
  FixedSystemSchemeSource,
  MediaQuerySystemSchemeSource,
  SystemSchemeSource,
} from './ngx-color-schemes.system-scheme';
import { SCHEMES, SystemScheme } from './ngx-color-schemes.types';

interface MediaQueryMock {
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
      if (index > -1) {
        listeners.splice(index, 1);
      }
    },
  } as unknown as MediaQueryList;

  spyOn(window, 'matchMedia').and.returnValue(mql);

  return {
    listeners,
    change(matches: boolean): void {
      (mql as { matches: boolean }).matches = matches;
      [...listeners].forEach((fn) => fn({ matches } as MediaQueryListEvent));
    },
  };
}

describe('SystemSchemeSource', () => {
  it('defaults to matchMedia version in the browser', () => {
    TestBed.configureTestingModule({});
    expect(TestBed.inject(SystemSchemeSource)).toBeInstanceOf(
      MediaQuerySystemSchemeSource
    );
  });

  it('defaults to fixed LIGHT version on the server', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const matchMedia = spyOn(window, 'matchMedia').and.callThrough();
    const source: SystemSchemeSource = TestBed.inject(SystemSchemeSource);

    expect(source).toBeInstanceOf(FixedSystemSchemeSource);
    expect(source.get()).toBe(SCHEMES.LIGHT);
    expect(matchMedia).not.toHaveBeenCalled();
  });

  describe('MediaQuerySystemSchemeSource', () => {
    it('get() follows matchMedia', () => {
      const media: MediaQueryMock = mockMatchMedia(true);
      const source = new MediaQuerySystemSchemeSource();
      expect(source.get()).toBe(SCHEMES.DARK);
      media.change(false);
      expect(source.get()).toBe(SCHEMES.LIGHT);
    });

    it('change emits initial value and changes, removes listener on unsubscribe', () => {
      const media: MediaQueryMock = mockMatchMedia(false);
      const source = new MediaQuerySystemSchemeSource();
      const values: SystemScheme[] = [];
      const sub = source.change.subscribe((s) => values.push(s));

      media.change(true);
      media.change(false);

      expect(values).toEqual([SCHEMES.LIGHT, SCHEMES.DARK, SCHEMES.LIGHT]);
      sub.unsubscribe();
      expect(media.listeners.length).toBe(0);
    });
  });

  describe('FixedSystemSchemeSource', () => {
    it('returns and emits the given scheme', () => {
      const source = new FixedSystemSchemeSource(SCHEMES.DARK);
      let value: SystemScheme | undefined;
      source.change.subscribe((s) => (value = s)).unsubscribe();
      expect(source.get()).toBe(SCHEMES.DARK);
      expect(value).toBe(SCHEMES.DARK);
    });
  });
});
