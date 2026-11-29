import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

// Where the user scheme is saved.
// Default: localStorage in the browser, memory on the server.
@Injectable({
  providedIn: 'root',
  useFactory: (): ColorSchemeStorage =>
    isPlatformBrowser(inject(PLATFORM_ID))
      ? new LocalColorSchemeStorage()
      : new MemoryColorSchemeStorage(),
})
export abstract class ColorSchemeStorage {
  abstract getItem(key: string): string | null;
  abstract setItem(key: string, value: string): void;
  abstract removeItem(key: string): void;
}

// localStorage version. Never throws (storage blocked or full = no persistence).
export class LocalColorSchemeStorage extends ColorSchemeStorage {
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  setItem(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // storage blocked or full
    }
  }

  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // storage blocked
    }
  }
}

// In-memory version (server, tests).
export class MemoryColorSchemeStorage extends ColorSchemeStorage {
  private readonly items = new Map<string, string>();

  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }

  removeItem(key: string): void {
    this.items.delete(key);
  }
}
