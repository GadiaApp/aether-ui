import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AeHoldButton } from './hold-button';

@Component({
  imports: [AeHoldButton],
  template: `<ae-hold-button
    action="déclencher"
    [disabled]="disabled()"
    (held)="count = count + 1"
  />`,
})
class Host {
  readonly disabled = signal(false);
  count = 0;
}

describe('AeHoldButton', () => {
  let fixture: ComponentFixture<Host>;
  let button: HTMLButtonElement;
  const count = () => fixture.componentInstance.count;
  const point = (type: string, options = {}) =>
    button.dispatchEvent(new MouseEvent(type, options));
  const key = (type: string, options = {}) =>
    button.dispatchEvent(
      new KeyboardEvent(type, { key: ' ', cancelable: true, ...options }),
    );

  beforeEach(() => {
    jasmine.clock().install();
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('button');
  });
  afterEach(() => jasmine.clock().uninstall());

  it('acts once, after two full seconds', () => {
    point('pointerdown');
    jasmine.clock().tick(1_999);
    expect(count()).toBe(0);
    jasmine.clock().tick(1);
    expect(count()).toBe(1);
    jasmine.clock().tick(5_000);
    expect(count()).toBe(1);
  });

  for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'blur'])
    it(`does nothing after a ${type} that comes too early`, () => {
      point('pointerdown');
      jasmine.clock().tick(1_900);
      point(type);
      jasmine.clock().tick(5_000);
      expect(count()).toBe(0);
    });

  it('ignores a click and the other buttons of a mouse', () => {
    button.click();
    point('pointerdown', { button: 2 });
    jasmine.clock().tick(5_000);
    expect(count()).toBe(0);
  });

  it('counts from the first press of a key that repeats', () => {
    key('keydown');
    jasmine.clock().tick(1_500);
    key('keydown', { repeat: true });
    jasmine.clock().tick(500);
    expect(count()).toBe(1);
  });

  it('does nothing when a key is released too early', () => {
    key('keydown');
    jasmine.clock().tick(1_900);
    key('keyup');
    jasmine.clock().tick(5_000);
    expect(count()).toBe(0);
  });

  it('stops when it is disabled or removed while it is held', () => {
    point('pointerdown');
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    jasmine.clock().tick(5_000);
    expect(count()).withContext('disabled').toBe(0);
    fixture.componentInstance.disabled.set(false);
    fixture.detectChanges();
    point('pointerdown');
    fixture.destroy();
    jasmine.clock().tick(5_000);
    expect(count()).withContext('removed').toBe(0);
  });
});
