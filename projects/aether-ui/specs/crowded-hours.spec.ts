import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeDetailBody,
  AeDetailLayout,
  AeOverviewWeek,
  DetailKind,
  OverviewCourse,
  OverviewRow,
} from '@gadia/aether-ui/timetable';

const course = (id: string, subject: string): OverviewCourse => ({
  id,
  subject,
  room: `B${id}`,
  teacher: 'Hélène Faure',
  detail: `2de B, groupe ${id}`,
});

@Component({
  imports: [AeDetailBody, AeDetailLayout, AeOverviewWeek],
  template: `
    <ae-detail-layout
      heading="Un cours"
      [kind]="kind()"
      [open]="chosen() !== null"
      [origin]="week.originLabel()"
      (closed)="chosen.set(null)"
      (returned)="chosen.set(null); week.reopen()"
    >
      <ae-overview-week
        #week
        pressable
        label="Classes"
        rowLabel="Classe"
        [days]="[{ label: 'Lundi 8 mars', hours: ['8 h', '9 h', '10 h'] }]"
        [rows]="rows"
        [chosenId]="chosen()"
        (chosen)="chosen.set($event.id ?? null)"
      />
      <ng-template aeDetail>Salle {{ chosen() }}</ng-template>
    </ae-detail-layout>
  `,
})
class Host {
  readonly week = viewChild.required(AeOverviewWeek);
  readonly kind = signal<DetailKind>('popover');
  readonly chosen = signal<string | null>(null);
  readonly rows: OverviewRow[] = [
    {
      id: '1',
      label: '2de B',
      slots: [
        { courses: [course('1', 'Anglais'), course('2', 'Espagnol')] },
        { courses: [course('3', 'Français')] },
        {
          courses: [4, 5, 6, 7, 8, 9].map((id) =>
            course(`${id}`, `Atelier ${id}`),
          ),
        },
      ],
    },
  ];
}

describe('courses at the same time in a week', () => {
  let fixture: ComponentFixture<Host>;
  let page: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    page = fixture.nativeElement;
    await settle();
  });

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((done) => setTimeout(done, 30));
    fixture.detectChanges();
  }
  const textOf = (element: Element | null) =>
    element?.textContent?.replace(/\s+/g, ' ').trim();
  const crowds = () =>
    page.querySelectorAll<HTMLButtonElement>('.ae-overview__crowd');
  const list = () => page.querySelector<HTMLElement>('ae-popover')!;
  const isListed = () => list().matches(':popover-open');
  const lines = () => list().querySelectorAll<HTMLButtonElement>('li button');
  const lookup = () => page.querySelector<HTMLElement>('.ae-lookup');
  async function press(button: HTMLElement) {
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    button.focus();
    button.click();
    await settle();
  }

  it('are bands with their number, four at most', () => {
    const shown = [...crowds()].map((one) => [
      one.querySelectorAll('.ae-overview__band').length,
      textOf(one.querySelector('.ae-overview__count')),
    ]);
    expect(shown).toEqual([
      [2, '2'],
      [4, '6'],
    ]);
    expect(textOf(crowds()[0])).toContain('2 cours : Anglais');
  });

  it('are all listed by a press, and the list closes with the next one', async () => {
    await press(crowds()[1]);
    expect(isListed()).toBeTrue();
    expect(textOf(list())).toContain('6 cours en même temps');
    expect(textOf(list())).toContain('Lundi 8 mars, 10 h');
    expect(lines().length).toBe(6);
    expect(textOf(lines()[0])).toContain('Hélène Faure, 2de B, groupe 4');
    expect(crowds()[1].getAttribute('aria-expanded')).toBe('true');
    await press(crowds()[1]);
    expect(isListed()).toBeFalse();
    expect(crowds()[1].getAttribute('aria-expanded')).toBe('false');
  });

  it('change the list when another place is pressed', async () => {
    await press(crowds()[1]);
    await press(crowds()[0]);
    expect(isListed()).toBeTrue();
    expect(lines().length).toBe(2);
  });

  it('open one next to its place, and lead back to the list', async () => {
    await press(crowds()[0]);
    await press(lines()[1]);
    expect(isListed()).toBeFalse();
    expect(fixture.componentInstance.chosen()).toBe('2');
    expect(crowds()[0].getAttribute('aria-expanded')).toBe('true');
    const [box, place] = [lookup()!, crowds()[0]].map((one) =>
      one.getBoundingClientRect(),
    );
    expect(Math.abs(box.top - place.top)).toBeLessThan(60);
    const back = lookup()!.querySelector<HTMLElement>('.ae-detail__origin')!;
    expect(textOf(back)).toBe('Les 2 cours');
    await press(back);
    expect(lookup()).toBeNull();
    expect(isListed()).toBeTrue();
    expect(lines().length).toBe(2);
  });

  it('offer no way back from a course that is alone', async () => {
    await press(crowds()[0]);
    await press(lines()[0]);
    fixture.componentInstance.chosen.set(null);
    await settle();
    await press(page.querySelector('.ae-overview__cell--open')!);
    expect(fixture.componentInstance.chosen()).toBe('3');
    expect(page.querySelector('.ae-detail__origin')).toBeNull();
  });

  it('lead back to the list from the drawer too', async () => {
    fixture.componentInstance.kind.set('drawer');
    await settle();
    await press(crowds()[0]);
    await press(lines()[0]);
    await press(page.querySelector('dialog .ae-detail__origin')!);
    expect(page.querySelector('dialog')).toBeNull();
    expect(isListed()).toBeTrue();
  });
});
