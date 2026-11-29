import {
  NgModule,
  Optional,
  SkipSelf,
  ModuleWithProviders,
  inject,
  provideEnvironmentInitializer,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxIconDarkComponent } from './icon-dark';
import { NgxIconLightComponent } from './icon-light';
import { NgxIconSystemComponent } from './icon-system';
import { NgxColorSchemesComponent } from './ngx-color-schemes.component';
import { ColorSchemeConfig } from './ngx-color-schemes.types';
import { NgxColorSchemesService } from './ngx-color-schemes.service';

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
    config: ColorSchemeConfig
  ): ModuleWithProviders<NgxColorSchemesModule> {
    return {
      ngModule: NgxColorSchemesModule,
      providers: [
        { provide: ColorSchemeConfig, useValue: config },
        // create the service at startup so the saved scheme is applied
        provideEnvironmentInitializer(() => inject(NgxColorSchemesService)),
      ],
    };
  }
}
