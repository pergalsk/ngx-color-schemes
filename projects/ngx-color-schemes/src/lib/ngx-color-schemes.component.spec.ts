import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgxColorSchemesComponent } from './ngx-color-schemes.component';
import { NgxColorSchemesService } from './ngx-color-schemes.service';
import { SCHEMES } from './ngx-color-schemes.types';

describe('NgxColorSchemesComponent', () => {
  let component: NgxColorSchemesComponent;
  let fixture: ComponentFixture<NgxColorSchemesComponent>;
  let host: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ NgxColorSchemesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NgxColorSchemesComponent);
    component = fixture.componentInstance;
    host = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('light-scheme', 'dark-scheme');
  });

  function iconClass(): string | null | undefined {
    return host.querySelector('svg')?.getAttribute('class');
  }

  it('should render the system icon by default', () => {
    expect(component.scheme).toBe(SCHEMES.SYSTEM);
    expect(iconClass()).toBe('ngx-icon-system');
    expect(host.querySelectorAll('svg').length).toBe(1);
  });

  it('should cycle LIGHT -> DARK -> SYSTEM on click with matching icon', () => {
    const steps: [SCHEMES, string, string][] = [
      [SCHEMES.LIGHT, 'ngx-icon-light', 'Color scheme: light'],
      [SCHEMES.DARK, 'ngx-icon-dark', 'Color scheme: dark'],
      [SCHEMES.SYSTEM, 'ngx-icon-system', 'Color scheme: system'],
    ];

    for (const [scheme, icon, label] of steps) {
      host.click();
      fixture.detectChanges();
      expect(component.scheme).toBe(scheme);
      expect(iconClass()).toBe(icon);
      expect(host.querySelectorAll('svg').length).toBe(1);
      expect(host.getAttribute('aria-label')).toBe(label);
    }
  });

  it('should store the chosen scheme via the service', () => {
    host.click();
    expect(localStorage.getItem('color-scheme-preference')).toBe('light-scheme');
    host.click();
    expect(localStorage.getItem('color-scheme-preference')).toBe('dark-scheme');
    expect(document.documentElement.classList.contains('dark-scheme')).toBeTrue();
    host.click();
    expect(localStorage.getItem('color-scheme-preference')).toBeNull();
  });

  it('should keep the new size after the icon changes', () => {
    fixture.componentRef.setInput('size', 48);
    fixture.detectChanges();
    host.click();
    fixture.detectChanges();
    expect(iconClass()).toBe('ngx-icon-light');
    expect(host.querySelector('svg')?.getAttribute('width')).toBe('48');
    expect(host.querySelector('svg')?.getAttribute('height')).toBe('48');
  });

  it('should follow scheme changes made by the service', () => {
    TestBed.inject(NgxColorSchemesService).setDarkScheme();
    fixture.detectChanges();
    expect(component.scheme).toBe(SCHEMES.DARK);
    expect(iconClass()).toBe('ngx-icon-dark');
    expect(host.getAttribute('aria-label')).toBe('Color scheme: dark');
  });

  it('should keep the size when the service changes the scheme', () => {
    fixture.componentRef.setInput('size', 20);
    fixture.detectChanges();
    TestBed.inject(NgxColorSchemesService).setLightScheme();
    fixture.detectChanges();
    expect(iconClass()).toBe('ngx-icon-light');
    expect(host.querySelectorAll('svg').length).toBe(1);
    expect(host.querySelector('svg')?.getAttribute('width')).toBe('20');
  });

  it('should cycle the full order with Enter', () => {
    const order: SCHEMES[] = [];
    for (let i = 0; i < 4; i++) {
      host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      fixture.detectChanges();
      order.push(component.scheme);
    }
    expect(order).toEqual([
      SCHEMES.LIGHT,
      SCHEMES.DARK,
      SCHEMES.SYSTEM,
      SCHEMES.LIGHT,
    ]);
  });

  it('should ignore other keys', () => {
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    fixture.detectChanges();
    expect(component.scheme).toBe(SCHEMES.SYSTEM);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the icon with the given size', () => {
    const svg: SVGElement | null = fixture.nativeElement.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg?.getAttribute('width')).toBe('32');
  });

  it('should update the icon when size changes', () => {
    fixture.componentRef.setInput('size', 48);
    fixture.detectChanges();
    const svg: SVGElement | null = host.querySelector('svg');
    expect(svg?.getAttribute('width')).toBe('48');
  });

  it('should be an accessible button', () => {
    expect(host.getAttribute('role')).toBe('button');
    expect(host.getAttribute('tabindex')).toBe('0');
    expect(host.getAttribute('aria-label')).toBe('Color scheme: system');
  });

  it('should toggle on Enter and update aria-label', () => {
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(component.scheme).toBe(SCHEMES.LIGHT);
    expect(host.getAttribute('aria-label')).toBe('Color scheme: light');
  });

  it('should toggle on Space and prevent page scroll', () => {
    const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    host.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.scheme).toBe(SCHEMES.LIGHT);
    expect(event.defaultPrevented).toBeTrue();
  });
});
