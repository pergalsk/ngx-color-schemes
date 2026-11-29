import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';

import {
  ColorSchemeStorage,
  LocalColorSchemeStorage,
  MemoryColorSchemeStorage,
} from './ngx-color-schemes.storage';

const KEY = 'storage-spec-key';

describe('ColorSchemeStorage', () => {
  afterEach(() => localStorage.removeItem(KEY));

  it('defaults to localStorage version in the browser', () => {
    TestBed.configureTestingModule({});
    expect(TestBed.inject(ColorSchemeStorage)).toBeInstanceOf(
      LocalColorSchemeStorage
    );
  });

  it('defaults to memory version on the server', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const getItem = spyOn(Storage.prototype, 'getItem').and.callThrough();
    const storage: ColorSchemeStorage = TestBed.inject(ColorSchemeStorage);

    expect(storage).toBeInstanceOf(MemoryColorSchemeStorage);
    storage.setItem(KEY, 'x');
    expect(storage.getItem(KEY)).toBe('x');
    expect(localStorage.getItem(KEY)).toBeNull();
    getItem.calls.reset();
    storage.getItem(KEY);
    expect(getItem).not.toHaveBeenCalled();
  });

  describe('LocalColorSchemeStorage', () => {
    const storage = new LocalColorSchemeStorage();

    it('reads, writes and removes localStorage', () => {
      storage.setItem(KEY, 'dark');
      expect(localStorage.getItem(KEY)).toBe('dark');
      expect(storage.getItem(KEY)).toBe('dark');
      storage.removeItem(KEY);
      expect(storage.getItem(KEY)).toBeNull();
    });

    // #12
    it('does not throw when localStorage throws', () => {
      const spies: jasmine.Spy[] = [
        spyOn(Storage.prototype, 'getItem').and.throwError('blocked'),
        spyOn(Storage.prototype, 'setItem').and.throwError('blocked'),
        spyOn(Storage.prototype, 'removeItem').and.throwError('blocked'),
      ];

      expect(storage.getItem(KEY)).toBeNull();
      expect(() => storage.setItem(KEY, 'dark')).not.toThrow();
      expect(() => storage.removeItem(KEY)).not.toThrow();

      spies.forEach((spy) => spy.and.callThrough()); // allow afterEach cleanup
    });
  });

  describe('MemoryColorSchemeStorage', () => {
    it('reads, writes and removes values in memory', () => {
      const storage = new MemoryColorSchemeStorage();
      expect(storage.getItem(KEY)).toBeNull();
      storage.setItem(KEY, 'light');
      expect(storage.getItem(KEY)).toBe('light');
      storage.removeItem(KEY);
      expect(storage.getItem(KEY)).toBeNull();
    });
  });
});
