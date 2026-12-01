import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideColorSchemes } from 'ngx-color-schemes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // empty config = default classes: light-scheme / dark-scheme
    provideColorSchemes({}),
  ]
};
