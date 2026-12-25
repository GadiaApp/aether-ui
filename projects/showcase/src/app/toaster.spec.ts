import { TestBed } from '@angular/core/testing';
import { AeToaster, AeToasterOutlet } from '@gadia/aether-ui';

describe('messages on a phone', () => {
  const frame = window.frameElement as HTMLElement;
  let former = '';

  beforeEach(() => {
    former = frame.style.cssText;
    frame.style.cssText = 'width: 360px; height: 700px';
  });
  afterEach(() => (frame.style.cssText = former));

  it('appear at the top, away from the buttons', async () => {
    const fixture = TestBed.createComponent(AeToasterOutlet);
    TestBed.inject(AeToaster).show('Fiche enregistrée.');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.matches(':popover-open')).toBeTrue();
    const { top, bottom } = fixture.nativeElement.getBoundingClientRect();
    expect(innerWidth).toBe(360);
    expect(top).toBeGreaterThan(0);
    expect(bottom).toBeLessThan(200);
  });
});
