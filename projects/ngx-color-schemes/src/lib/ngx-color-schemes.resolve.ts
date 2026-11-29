import { SCHEMES, SystemScheme, UserScheme } from './ngx-color-schemes.types';

// Effective scheme: the user scheme, or the system scheme when user picked SYSTEM.
export function resolveScheme(
  userScheme: UserScheme,
  systemScheme: SystemScheme
): SystemScheme {
  return userScheme === SCHEMES.SYSTEM ? systemScheme : userScheme;
}
