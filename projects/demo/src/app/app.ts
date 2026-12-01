import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NgxColorSchemesComponent,
  NgxColorSchemesService,
  NgxIconDarkComponent,
  NgxIconLightComponent,
  NgxIconSystemComponent,
} from 'ngx-color-schemes';

@Component({
  imports: [
    NgxColorSchemesComponent,
    NgxIconLightComponent,
    NgxIconDarkComponent,
    NgxIconSystemComponent,
  ],
  selector: 'app-root',
  styles: [
    'header { display: flex; align-items: center; justify-content: space-between; }',
  ],
  template: `
    <header>
      <h1>ngx-color-schemes demo</h1>
      <ngx-color-schemes [size]="32" />
    </header>

    <p>User choice: <strong>{{ userScheme() }}</strong></p>
    <p>Scheme in use: <strong>{{ scheme() }}</strong></p>

    <h2>Icons</h2>
    <ngx-icon-light [size]="48" />
    <ngx-icon-dark [size]="48" />
    <ngx-icon-system [size]="48" />
  `,
})
export class App {
  private readonly service = inject(NgxColorSchemesService);

  protected readonly userScheme = toSignal(this.service.userSchemeChange);
  // schemeChange emits only on change, so start with the current scheme
  protected readonly scheme = toSignal(this.service.schemeChange, {
    initialValue: this.service.getScheme(),
  });
}
