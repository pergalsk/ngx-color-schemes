import {
  ChangeDetectionStrategy,
  Component,
  Input,
  Signal,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SCHEMES, UserScheme } from './ngx-color-schemes.types';
import { NgxColorSchemesService } from './ngx-color-schemes.service';
import { NgxIconDarkComponent } from './icon-dark';
import { NgxIconLightComponent } from './icon-light';
import { NgxIconSystemComponent } from './icon-system';

// Order in which a click / Enter / Space cycles the schemes.
const SCHEME_CYCLE: readonly UserScheme[] = [
  SCHEMES.LIGHT,
  SCHEMES.DARK,
  SCHEMES.SYSTEM,
];

@Component({
  selector: 'ngx-color-schemes',
  imports: [NgxIconLightComponent, NgxIconDarkComponent, NgxIconSystemComponent],
  template: `@switch (scheme) {
    @case (SCHEMES.LIGHT) { <ngx-icon-light [size]="size" /> }
    @case (SCHEMES.DARK) { <ngx-icon-dark [size]="size" /> }
    @case (SCHEMES.SYSTEM) { <ngx-icon-system [size]="size" /> }
  }`,
  host: {
    role: 'button',
    tabindex: '0',
    '[attr.aria-label]': 'ariaLabel',
    '(click)': 'onClick()',
    '(keydown.enter)': 'onKeydown($event)',
    '(keydown.space)': 'onKeydown($event)',
  },
  styles: [':host { display: inline-block; cursor: pointer }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxColorSchemesComponent {
  @Input()
  size: number = 32;

  protected readonly SCHEMES = SCHEMES;

  ngxColorSchemesService: NgxColorSchemesService = inject(
    NgxColorSchemesService
  );

  private readonly userScheme: Signal<UserScheme> = toSignal(
    this.ngxColorSchemesService.userSchemeChange,
    { initialValue: SCHEMES.SYSTEM }
  );

  get scheme(): UserScheme {
    return this.userScheme();
  }

  get ariaLabel(): string {
    return `Color scheme: ${this.scheme.toLowerCase()}`;
  }

  onClick(): void {
    this.setNextScheme();
  }

  onKeydown(event: Event): void {
    event.preventDefault(); // prevent page scroll on Space
    this.setNextScheme();
  }

  setNextScheme(): void {
    this.ngxColorSchemesService.setUserScheme(this.getNextScheme());
  }

  getNextScheme(): UserScheme {
    const index: number = SCHEME_CYCLE.indexOf(this.scheme);
    return SCHEME_CYCLE[(index + 1) % SCHEME_CYCLE.length];
  }
}
