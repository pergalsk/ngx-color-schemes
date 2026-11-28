import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ComponentRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  Type,
  ViewChild,
  ViewContainerRef,
  inject,
} from '@angular/core';
import { Subscription } from 'rxjs';
import {
  SCHEMES,
  UserScheme,
  NgxIconAbstract,
} from './ngx-color-schemes.types';
import { NgxColorSchemesService } from './ngx-color-schemes.service';
import { NgxIconDarkComponent } from './icon-dark';
import { NgxIconLightComponent } from './icon-light';
import { NgxIconSystemComponent } from './icon-system';

@Component({
  selector: 'ngx-color-schemes',
  template: `<ng-container #container></ng-container>`,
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
export class NgxColorSchemesComponent
  implements AfterViewInit, OnChanges, OnDestroy
{
  @Input()
  size: number = 32;

  @ViewChild('container', { read: ViewContainerRef })
  container!: ViewContainerRef;

  cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  ngxColorSchemesService: NgxColorSchemesService = inject(
    NgxColorSchemesService
  );

  scheme: UserScheme = SCHEMES.SYSTEM;

  private componentRef?: ComponentRef<NgxIconAbstract>;

  schemeChange$: Subscription =
    this.ngxColorSchemesService.userSchemeChange.subscribe(
      (scheme: UserScheme) => {
        this.scheme = scheme;
        this.cdr.markForCheck();
        this.createIcon();
      }
    );

  schemeMap = new Map<UserScheme, Type<NgxIconAbstract>>([
    [SCHEMES.LIGHT, NgxIconLightComponent],
    [SCHEMES.DARK, NgxIconDarkComponent],
    [SCHEMES.SYSTEM, NgxIconSystemComponent],
  ]);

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
    const keys: UserScheme[] = [...this.schemeMap.keys()];
    const index: number = keys.indexOf(this.scheme);
    const nextIndex: number = (index + 1) % keys.length;
    return keys[nextIndex];
  }

  createIcon(): void {
    if (!this.container) {
      return;
    }

    const iconComponent = this.schemeMap.get(this.scheme);
    if (!iconComponent) {
      return;
    }

    this.container.clear();

    this.componentRef =
      this.container.createComponent<NgxIconAbstract>(iconComponent);
    this.componentRef.setInput('size', this.size);
    this.cdr.detectChanges();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['size']) {
      this.componentRef?.setInput('size', this.size);
    }
  }

  ngAfterViewInit(): void {
    this.createIcon();
  }

  ngOnDestroy(): void {
    this.schemeChange$.unsubscribe();
  }
}
