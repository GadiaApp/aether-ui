import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AeToaster, AeToasterOutlet } from '@gadia/aether-ui';

describe('a message under the pointer', () => {
  let fixture: ComponentFixture<AeToasterOutlet>;
  let toaster: AeToaster;

  beforeEach(() => {
    jasmine.clock().install();
    fixture = TestBed.createComponent(AeToasterOutlet);
    toaster = TestBed.inject(AeToaster);
    toaster.show('Fiche enregistrée.');
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    jasmine.clock().uninstall();
  });

  const point = (kind: string) =>
    (fixture.nativeElement as HTMLElement).dispatchEvent(new Event(kind));

  it('leaves when it only appeared where the pointer was', () => {
    point('pointerenter');
    jasmine.clock().tick(7000);
    expect(toaster.toasts().length).toBe(0);
  });

  it('stays while the person points at it', () => {
    point('pointermove');
    jasmine.clock().tick(20_000);
    expect(toaster.toasts().length).toBe(1);
    point('pointerleave');
    jasmine.clock().tick(7000);
    expect(toaster.toasts().length).toBe(0);
  });
});
