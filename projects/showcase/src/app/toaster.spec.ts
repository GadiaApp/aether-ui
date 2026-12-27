import { TestBed } from '@angular/core/testing';
import { AeToaster, AeToasterOutlet } from '@gadia/aether-ui';

describe('messages', () => {
  const frame = window.frameElement as HTMLElement;
  let former = '';

  beforeEach(() => {
    former = frame.style.cssText;
    frame.style.cssText = 'width: 360px; height: 700px';
  });
  afterEach(() => (frame.style.cssText = former));

  it('appear at the top on a phone, away from the buttons', async () => {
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

  it('leave the bar at the bottom of a computer free', async () => {
    frame.style.cssText = 'width: 1000px; height: 700px';
    const fixture = TestBed.createComponent(AeToasterOutlet);
    document.body.append(fixture.nativeElement);
    TestBed.inject(AeToaster).show('Fiche enregistrée.');
    await fixture.whenStable();
    const bottom = () => fixture.nativeElement.getBoundingClientRect().bottom;
    const bar = document.createElement('div');
    bar.className = 'ae-summarybar';
    const alone = bottom();
    document.body.append(bar);
    const above = bottom();
    bar.remove();
    fixture.destroy();
    expect(alone - above).toBeGreaterThan(60);
  });
});
