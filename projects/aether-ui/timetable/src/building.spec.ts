import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeAvailabilityGrid,
  AeHoursLeft,
  AeImportanceScale,
  AeRankedPlaces,
  AeRunSteps,
  AeWeekCalendar,
  Degree,
  Importance,
  RankedPlace,
  SchoolWeek,
  Unavailability,
  WeekKind,
} from './public-api';

@Component({
  imports: [
    AeAvailabilityGrid,
    AeHoursLeft,
    AeImportanceScale,
    AeRankedPlaces,
    AeRunSteps,
    AeWeekCalendar,
  ],
  template: `
    <ae-ranked-places
      [places]="places"
      [first]="2"
      (chosen)="chosen = $event"
    />
    <ae-hours-left [shared]="shared()" [total]="4" />
    <ae-run-steps [steps]="steps" [current]="1" />
    <ae-importance-scale label="Peu d’heures vides" [(value)]="importance" />
    <ae-week-calendar
      [weeks]="weeks"
      [view]="view()"
      (changed)="changes.push([$event.week.id, $event.kind])"
    />
    <ae-availability-grid
      label="Indisponibilités"
      [days]="days"
      [hours]="['8 h', '9 h']"
      [week]="week()"
      [(degree)]="degree"
      [(value)]="value"
    />
  `,
})
class Host {
  readonly shared = signal(4);
  readonly importance = signal<Importance>('medium');
  readonly view = signal<'calendar' | 'list'>('calendar');
  readonly week = signal<WeekKind | undefined>(undefined);
  readonly degree = signal<Degree | null>('required');
  readonly value = signal<Unavailability[]>([]);
  readonly days = [
    { label: 'Lundi', slots: 2 },
    { label: 'Mercredi', slots: 1 },
  ];
  readonly steps = [{ title: 'Un' }, { title: 'Deux' }, { title: 'Trois' }];
  readonly places: RankedPlace[] = [
    { id: 'a', when: 'Lundi 8 h', state: 'free', reason: 'Rien ne gêne' },
    { id: 'b', when: 'Mardi 8 h', state: 'impossible', reason: 'Salle prise' },
    { id: 'c', when: 'Jeudi 8 h', state: 'discouraged', reason: 'Tard' },
  ];
  readonly weeks: SchoolWeek[] = [
    {
      id: '1',
      month: 'Octobre',
      short: '11 au 15',
      full: 'Du 11 au 15 octobre',
      kind: 'A',
    },
    {
      id: '2',
      month: 'Octobre',
      short: '18 au 22',
      full: 'Du 18 au 22 octobre',
      kind: null,
    },
  ];
  readonly changes: [string, WeekKind][] = [];
  chosen?: RankedPlace;
}

describe('building a timetable', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const all = <T extends HTMLElement>(selector: string) =>
    [...fixture.nativeElement.querySelectorAll(selector)] as T[];
  const text = (selector: string) =>
    all(selector)[0].textContent!.replace(/\s+/g, ' ').trim();
  const cell = (name: string) =>
    all(`[data-cell="${name}"]`)[0] as HTMLButtonElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('never lets an impossible place be chosen, and says why', () => {
    const [free, impossible] = all<HTMLButtonElement>('.ae-places__one');
    impossible.click();
    expect(host.chosen).toBeUndefined();
    expect(impossible.textContent).toContain('Salle prise');
    free.click();
    expect(host.chosen).toBe(host.places[0]);
  });

  it('shows the other places on demand', async () => {
    const more = all('ae-ranked-places > button')[0];
    expect(more.textContent?.trim()).toBe('Voir l’autre place');
    more.click();
    await fixture.whenStable();
    expect(all('.ae-places__one').length).toBe(3);
    expect(all('ae-ranked-places > button').length).toBe(0);
  });

  it('says how many hours are left, or too many', async () => {
    expect(text('ae-hours-left')).toBe('Tout est réparti : 4 h sur 4 h');
    host.shared.set(2.5);
    await fixture.whenStable();
    expect(text('ae-hours-left')).toBe('Il reste 1,5 h à répartir sur 4 h');
    host.shared.set(5);
    await fixture.whenStable();
    expect(text('ae-hours-left')).toContain('1 h de trop');
  });

  it('says which step is going on', () => {
    expect(all('.ae-runsteps li').map((step) => step.className)).toEqual([
      'is-done',
      'is-current',
      'is-coming',
    ]);
    expect(text('.ae-runsteps [aria-current="step"]')).toContain('Deux');
  });

  it('reads the importance in full', () => {
    const [, , , highest] = all('ae-importance-scale input');
    expect(highest.getAttribute('aria-label')).toBe('très important');
    highest.click();
    expect(host.importance()).toBe('highest');
  });

  it('changes a week in the calendar, never one of the holidays', () => {
    const weeks = all('ae-week-calendar button');
    expect(weeks.length).toBe(1);
    expect(text('ae-week-calendar button')).toBe(
      'Semaine du 11 au 15 Octobre : semaine A Changer',
    );
    weeks[0].click();
    expect(host.changes).toEqual([['1', 'B']]);
  });

  it('changes a week from the list, only when the answer is another', async () => {
    host.view.set('list');
    await fixture.whenStable();
    const [a, b] = all('ae-week-calendar input');
    a.dispatchEvent(new Event('change'));
    expect(host.changes).toEqual([]);
    b.click();
    expect(host.changes).toEqual([['1', 'B']]);
  });

  describe('availabilities', () => {
    it('paints an hour, replaces it, then erases it', async () => {
      cell('0-1').click();
      expect(host.value()).toEqual([{ day: 0, slot: 1, degree: 'required' }]);
      host.degree.set('wished');
      host.week.set('A');
      await fixture.whenStable();
      cell('0-1').click();
      await fixture.whenStable();
      expect(host.value()).toEqual([
        { day: 0, slot: 1, degree: 'wished', week: 'A' },
      ]);
      expect(text('[data-cell="0-1"]')).toBe('Lundi 9 h : À éviter semaine A');
      host.degree.set(null);
      await fixture.whenStable();
      cell('0-1').click();
      expect(host.value()).toEqual([]);
    });

    it('fills a day, without its closed hours', () => {
      all('.ae-availability__day')[1].click();
      expect(host.value()).toEqual([{ day: 1, slot: 0, degree: 'required' }]);
    });

    it('moves with the arrows, and stays on the open hours', () => {
      const press = (key: string) =>
        document.activeElement!.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true }),
        );
      cell('0-0').focus();
      press('ArrowRight');
      expect(document.activeElement).toBe(cell('1-0'));
      press('ArrowDown');
      expect(document.activeElement).toBe(cell('1-0'));
      press('ArrowLeft');
      press('ArrowDown');
      expect(document.activeElement).toBe(cell('0-1'));
    });
  });
});
