import { resolveScheme } from './ngx-color-schemes.resolve';
import { SCHEMES } from './ngx-color-schemes.types';

describe('resolveScheme', () => {
  it('returns system scheme when user scheme is SYSTEM', () => {
    expect(resolveScheme(SCHEMES.SYSTEM, SCHEMES.LIGHT)).toBe(SCHEMES.LIGHT);
    expect(resolveScheme(SCHEMES.SYSTEM, SCHEMES.DARK)).toBe(SCHEMES.DARK);
  });

  it('returns user scheme when it is LIGHT or DARK', () => {
    expect(resolveScheme(SCHEMES.LIGHT, SCHEMES.DARK)).toBe(SCHEMES.LIGHT);
    expect(resolveScheme(SCHEMES.DARK, SCHEMES.LIGHT)).toBe(SCHEMES.DARK);
  });
});
