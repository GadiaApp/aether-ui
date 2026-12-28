import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AeBreadcrumbs, AeCounts } from '@gadia/aether-ui';

const LEAST_TARGET = 24;

describe('Sizes', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideRouter([])] }),
  );

  it('leaves room for a finger on the path of a page', async () => {
    const fixture = TestBed.createComponent(AeBreadcrumbs);
    fixture.componentRef.setInput('items', [
      { label: 'Absences', link: '/absences' },
      { label: 'Émile Colin' },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector('a')!;
    const { height } = link.getBoundingClientRect();
    expect(height).toBeGreaterThanOrEqual(LEAST_TARGET);
  });

  it('puts the counts of a list under each other, their numbers at the end', async () => {
    const fixture = TestBed.createComponent(AeCounts);
    fixture.componentRef.setInput('heading', 'Cette année');
    fixture.componentRef.setInput('layout', 'list');
    fixture.componentRef.setInput('counts', [
      { label: 'absences', count: 4 },
      { label: 'retard', count: 1 },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h2')?.textContent).toContain('Cette année');
    const [first, second] = [...root.querySelectorAll('li')].map((line) =>
      line.getBoundingClientRect(),
    );
    expect(second.top).toBeGreaterThanOrEqual(first.bottom);
    const [number, label] = [
      ...root.querySelectorAll('li:first-child > * > *'),
    ];
    expect(number.getBoundingClientRect().left).toBeGreaterThan(
      label.getBoundingClientRect().right,
    );
  });
});
