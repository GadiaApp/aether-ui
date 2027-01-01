import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AeCard, AeCountBars, AeTotalBreakdown } from '../public-api';

@Component({
  imports: [AeCard, AeCountBars, AeTotalBreakdown],
  template: `
    <ae-total-breakdown
      label="pages reçues"
      problem="Une page manque."
      [total]="total()"
      [parts]="[
        { id: 'read', count: 7, label: 'lues' },
        { id: 'doubt', count: 2, label: 'à relire', needsAction: true },
        { id: 'blank', count: 0, label: 'blanches', needsAction: true },
      ]"
      [(value)]="open"
    />
    <ae-count-bars
      label="Spécialités"
      unit="élève"
      [most]="most()"
      [bars]="[
        { label: 'Maths', count: 40 },
        { label: 'Arts', count: 1 },
        { label: 'Latin', count: 0 },
      ]"
    />
    <ae-card heading="L’essai" [step]="2" />
  `,
})
class Host {
  readonly total = signal(9);
  readonly open = signal<string | null>(null);
  readonly most = signal<number | undefined>(undefined);
}

describe('Parts to count', () => {
  let fixture: ComponentFixture<Host>;
  const all = <T extends HTMLElement>(selector: string) => [
    ...(fixture.nativeElement as HTMLElement).querySelectorAll<T>(selector),
  ];
  const lines = () => all<HTMLButtonElement>('ae-total-breakdown button');
  const widths = () =>
    all('.ae-countbars__track > span').map(({ style }) => style.width);

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
  });

  it('say when the parts do not add up to the total', () => {
    expect(all('ae-total-breakdown [role="alert"]').length).toBe(0);
    fixture.componentInstance.total.set(10);
    fixture.detectChanges();
    expect(all('ae-total-breakdown [role="alert"]')[0].textContent).toContain(
      'Une page manque.',
    );
  });

  it('open one part at a time, and close it', () => {
    lines()[0].click();
    lines()[1].click();
    fixture.detectChanges();
    expect(lines().map((line) => line.getAttribute('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
    ]);
    lines()[1].click();
    expect(fixture.componentInstance.open()).toBeNull();
  });

  it('ask nothing for an empty part, and do not open it', () => {
    expect(lines().map(({ disabled }) => disabled)).toEqual([
      false,
      false,
      true,
    ]);
    const asks = lines().map((line) => line.textContent?.includes('À traiter'));
    expect(asks).toEqual([false, true, false]);
  });

  it('write each count with its unit', () => {
    const texts = all('ae-count-bars li strong').map((one) => one.textContent);
    expect(texts.map((text) => text?.replace(/\s/g, ' '))).toEqual([
      '40 élèves',
      '1 élève',
      '0 élève',
    ]);
  });

  it('draw the bars against the highest count, or against the given one', () => {
    expect(widths()).toEqual(['100%', '2.5%', '0%']);
    fixture.componentInstance.most.set(80);
    fixture.detectChanges();
    expect(widths()[0]).toBe('50%');
  });

  it('read the number of a card before its heading', () => {
    const [title] = all('ae-card [role="heading"]');
    const read = [...title.childNodes]
      .filter(
        (node) =>
          node.nodeType !== Node.COMMENT_NODE && !(node as Element).ariaHidden,
      )
      .map((node) => node.textContent?.trim())
      .filter(Boolean);
    expect(read).toEqual(['Étape 2,', 'L’essai']);
  });
});
