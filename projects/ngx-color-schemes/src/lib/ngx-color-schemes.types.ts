export interface ColorSchemeClasses {
  lightSchemeClass: string;
  darkSchemeClass: string;
}

// Contract for icon components rendered by NgxColorSchemesComponent.
export interface NgxIconAbstract {
  size?: number;
}

export abstract class ColorSchemeConfig {
  lightSchemeClass: string;
  darkSchemeClass: string;
  storageKey?: string;

  constructor(lightSchemeClass: string, darkSchemeClass: string) {
    this.lightSchemeClass = lightSchemeClass;
    this.darkSchemeClass = darkSchemeClass;
  }
}

export enum SCHEMES {
  SYSTEM = 'SYSTEM',
  LIGHT = 'LIGHT',
  DARK = 'DARK',
}

// Scheme reported by the OS / browser.
export type SystemScheme = Exclude<SCHEMES, SCHEMES.SYSTEM>;
// Scheme chosen by the user (SYSTEM = follow the OS).
export type UserScheme = SCHEMES;
// Alias of UserScheme, kept for backward compatibility.
export type Scheme = UserScheme;
