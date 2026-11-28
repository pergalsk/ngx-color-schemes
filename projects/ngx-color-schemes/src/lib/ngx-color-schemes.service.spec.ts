import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';

import { NgxColorSchemesService } from './ngx-color-schemes.service';
import { SCHEMES, SystemScheme } from './ngx-color-schemes.types';

const STORAGE_KEY = 'color-scheme-preference';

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
});
