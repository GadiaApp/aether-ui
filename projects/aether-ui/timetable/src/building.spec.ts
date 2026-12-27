import { Component, signal, ViewEncapsulation } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeAvailabilityGrid,
  AeHoursLeft,
  AeImportanceScale,
  AeRankedPlaces,
  AeRunSteps,
  AeTimetable,
  AeWeekCalendar,
  AvailabilityDay,
  Degree,
  Importance,
  RankedPlace,
  SchoolWeek,
  TimetableCourse,
  TimetablePlace,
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
    <ae-importance-scale
      label="Peu d’heures vides"
      [optional]="isOptional()"
      [(value)]="importance"
    />
    <ae-week-calendar
      [weeks]="weeks"
      [view]="view()"
      (changed)="changes.push([$event.week.id, $event.kind])"
    />
    <ae-availability-grid
      label="Indisponibilités"
      [days]="days()"
      [hours]="hours()"
      [week]="week()"
      [(degree)]="degree"
      [(value)]="value"
    />
  `,
})
class Host {
  readonly shared = signal(4);
  readonly importance = signal<Importance>('medium');
  readonly isOptional = signal(false);
  readonly view = signal<'calendar' | 'list'>('calendar');
  readonly week = signal<WeekKind | undefined>(undefined);
  readonly degree = signal<Degree | null>('required');
  readonly value = signal<Unavailability[]>([]);
  readonly hours = signal(['8 h', '9 h']);
  readonly days = signal<AvailabilityDay[]>([
    { label: 'Lundi', slots: 2 },
    { label: 'Mercredi', slots: 1 },
  ]);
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

  it('offers no importance at all only when asked', async () => {
    expect(all('ae-importance-scale input').length).toBe(4);
    host.isOptional.set(true);
    await fixture.whenStable();
    const [none, , medium] = all<HTMLInputElement>('ae-importance-scale input');
    expect(none.getAttribute('aria-label')).toBe('sans importance');
    expect(medium.checked).toBeTrue();
    none.click();
    expect(host.importance()).toBe('none');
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

    it('goes over the hours that a day does not have', async () => {
      host.hours.set(['8 h', '8 h 30', '9 h']);
      host.days.set([
        { label: 'Lundi', slots: 3, closed: [0, 1] },
        { label: 'Mardi', slots: 3, closed: [1] },
      ]);
      await fixture.whenStable();
      expect(cell('0-0')).toBeUndefined();
      expect(all('[data-cell][tabindex="0"]')).toEqual([cell('0-2')]);
      all('.ae-availability__day')[1].click();
      expect(host.value().map(({ slot }) => slot)).toEqual([0, 2]);
      cell('1-0').focus();
      const down = new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
      });
      cell('1-0').dispatchEvent(down);
      expect(document.activeElement).toBe(cell('1-2'));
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

@Component({
  imports: [AeTimetable],
  template: `
    <ae-timetable
      label="Semaine"
      [days]="days"
      [slots]="slots"
      [closures]="[{ day: 1, from: 9, to: 11, label: 'Pas de cours' }]"
      [courses]="courses()"
      [places]="places"
      [conflictsOpen]="open()"
      [readOnly]="isRead()"
      [startHour]="8"
      [endHour]="11"
      (placed)="placed.push($event.id)"
      (chosen)="chosen.push($event.id)"
      (dropped)="dropped = dropped + 1"
    />
  `,
  styles: `
    .ae-timetable {
      display: grid;
      grid-template-columns: 60px 200px 200px;
    }
    .ae-timetable__col {
      position: relative;
    }
    .ae-timetable__slot {
      position: absolute;
    }
    .ae-timetable__slot > button {
      width: 100%;
      height: 100%;
    }
  `,
  encapsulation: ViewEncapsulation.None,
})
class GridHost {
  readonly days = [
    { label: 'Lundi', date: '' },
    { label: 'Mardi', date: '' },
  ];
  readonly slots = [
    { from: 8, to: 9 },
    { from: 9, to: 10 },
    { from: 10, to: 11 },
  ];
  readonly open = signal(true);
  readonly isRead = signal(false);
  readonly courses = signal<TimetableCourse[]>([
    { id: 'c1', day: 0, from: 8, to: 9, subject: 'Anglais', selected: true },
    {
      id: 'c2',
      day: 0,
      from: 9,
      to: 10,
      subject: 'Latin',
      week: 'A',
      aim: { state: 'impossible', reason: 'La salle est prise.' },
    },
  ]);
  readonly places: TimetablePlace[] = [
    { id: 'under', day: 0, from: 8, to: 9 },
    { id: 'shared', day: 0, from: 9, to: 10, week: 'B' },
    { id: 'late', day: 0, from: 10, to: 11, conflict: 'Classe prise.' },
    { id: 'free', day: 1, from: 8, to: 9 },
  ];
  readonly placed: (string | undefined)[] = [];
  readonly chosen: (string | undefined)[] = [];
  dropped = 0;
}

describe('the grid while a course is being placed', () => {
  let fixture: ComponentFixture<GridHost>;
  let host: GridHost;
  const all = <T extends HTMLElement>(selector: string) =>
    [...fixture.nativeElement.querySelectorAll(selector)] as T[];
  const press = (key: string) =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );

  beforeEach(async () => {
    fixture = TestBed.createComponent(GridHost);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('hides a place under a course, unless their weeks differ', () => {
    for (const place of all('.ae-timetable__place')) place.click();
    expect(host.placed).toEqual(['shared', 'free']);
    const [, latin, shared] = all('.ae-timetable__slot');
    expect(shared.style.height).toBe(latin.style.height);
    expect(parseFloat(shared.style.top)).toBeGreaterThan(
      parseFloat(latin.style.top),
    );
    expect(shared.textContent).toContain('Lundi, 9\u00a0h, semaine B');
  });

  it('lets a conflict be pressed only when the page asks for it', async () => {
    all('button.ae-timetable__conflict')[0].click();
    expect(host.placed).toEqual(['late']);
    host.open.set(false);
    await fixture.whenStable();
    expect(all('button.ae-timetable__conflict').length).toBe(0);
    expect(all('.ae-timetable__conflict')[0].textContent).toContain(
      'Classe prise.',
    );
  });

  it('says which course is chosen, and why another is in the way', () => {
    const [english, latin] = all('button[aeCourse]');
    expect(english.getAttribute('aria-pressed')).toBe('true');
    expect(latin.getAttribute('aria-pressed')).toBeNull();
    expect(latin.textContent).toContain('La salle est prise.');
    latin.click();
    expect(host.chosen).toEqual(['c2']);
  });

  it('goes around with the arrows, and gives up with Escape', () => {
    all('button[aeCourse]')[0].focus();
    press('ArrowRight');
    expect(document.activeElement).toBe(all('.ae-timetable__place')[1]);
    press('ArrowLeft');
    press('ArrowDown');
    expect(document.activeElement).toBe(all('button[aeCourse]')[1]);
    press('Escape');
    expect(host.dropped).toBe(1);
  });

  it('has nothing to press when it is only read', async () => {
    host.isRead.set(true);
    await fixture.whenStable();
    expect(all('button').length).toBe(0);
    const [english, latin] = all('ae-course');
    expect(english.textContent).toContain('Anglais');
    expect(latin.textContent).toContain('Semaine A');
    expect(all('.ae-timetable__place').length).toBe(0);
  });

  it('writes the periods of the day, and where there is no course', () => {
    const [first] = all('.ae-timetable__hour');
    expect(first.textContent!.replace(/\s+/g, ' ').trim()).toBe('8 h9 h');
    expect(all('.ae-timetable__closed')[0].textContent?.trim()).toBe(
      'Pas de cours',
    );
  });
});
