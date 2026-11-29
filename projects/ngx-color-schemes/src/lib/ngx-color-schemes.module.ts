import {
  NgModule,
  Optional,
  SkipSelf,
  ModuleWithProviders,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxIconDarkComponent } from './icon-dark';
import { NgxIconLightComponent } from './icon-light';
import { NgxIconSystemComponent } from './icon-system';
import { NgxColorSchemesComponent } from './ngx-color-schemes.component';
import { ColorSchemeConfig } from './ngx-color-schemes.types';
import { provideColorSchemes } from './ngx-color-schemes.providers';

@NgModule({
  imports: [
    CommonModule,
    NgxIconDarkComponent,
    NgxIconLightComponent,
    NgxIconSystemComponent,
    NgxColorSchemesComponent,
  ],
  exports: [
    NgxIconDarkComponent,
    NgxIconLightComponent,
    NgxIconSystemComponent,
    NgxColorSchemesComponent,
  ],
})
export class NgxColorSchemesModule {
  constructor(@Optional() @SkipSelf() parentModule: NgxColorSchemesModule) {
    if (parentModule) {
      throw new Error(
        'NgxColorSchemesModule is already loaded. Import NgxColorSchemesModule.forRoot() once in the root module only. ' +
          'Elsewhere import NgxColorSchemesComponent directly.'
      );
    }
  }

  static forRoot(
    config: Partial<ColorSchemeConfig>
  ): ModuleWithProviders<NgxColorSchemesModule> {
    return {
      ngModule: NgxColorSchemesModule,
      providers: [provideColorSchemes(config)],
    };
  }
}
