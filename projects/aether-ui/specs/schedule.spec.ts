import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeOverviewSheet,
  AeOverviewTable,
  AeOverviewWeek,
  AeScheduleWeek,
  AeSwipe,
  OverviewRow,
  ScheduleLesson,
} from '@gadia/aether-ui/timetable';

@Component({
  imports: [
    AeOverviewSheet,
    AeOverviewTable,
    AeOverviewWeek,
    AeScheduleWeek,
    AeSwipe,
  ],
  template: `
    <ae-schedule-week
      label="Semaine"
      [days]="days"
      [lessons]="lessons()"
      [slots]="slots"
      [breaks]="[{ from: 9, to: 9.25 }]"
      [closed]="[{ day: 1, from: 9.25, to: 10.25, label: 'Pas de cours' }]"
      [today]="0"
    />
    <ae-overview-week
      label="Classes"
      rowLabel="Classe"
      [days]="[
        { label: 'Lundi', hours: ['8 h', '9 h'] },
        { label: 'Mardi', hours: ['8 h'] },
      ]"
      [rows]="rows"
    />
    <ae-overview-table
      readOnly
      opensRows
      label="Lundi"
      rowLabel="Classe"
      [hours]="['8 h', '9 h', '10 h']"
      [rows]="rows"
      (rowChosen)="opened = $event.id"
    />
    <ae-overview-sheet
      label="Lundi"
      rowLabel="Classe"
      [hours]="['8 h', '9 h', '10 h']"
      [rows]="rows"
    />
    <div aeSwipe id="swipe" (swiped)="moves.push($event)"></div>
  `,
})
class Host {
  readonly days = [
    { label: 'Lundi', date: '8 mars' },
    { label: 'Mardi', date: '9 mars' },
  ];
  readonly slots = [
    { from: 8, to: 9 },
    { from: 9.25, to: 10.25 },
  ];
  readonly moves: number[] = [];
  opened = '';
  readonly lessons = signal<ScheduleLesson[]>([
    {
      id: 'a',
      day: 0,
      from: 8,
      to: 9,
      subject: 'Français',
      room: 'B204',
      detail: 'Hélène Faure',
      moment: 'now',
    },
    {
      id: 'b',
      day: 0,
      from: 9.25,
      to: 10.25,
      subject: 'Anglais',
      room: 'A112',
      change: 'cancelled',
    },
    {
      id: 'c',
      day: 1,
      from: 8,
      to: 9,
      subject: 'Mathématiques',
      change: 'substitute',
      changeText: 'Remplacé par Enzo Rey',
    },
  ]);
  readonly rows: OverviewRow[] = [
    {
      id: '1',
      label: '2de B',
      slots: [
        {
          courses: [
            { subject: 'Français', code: 'FR', room: 'B204' },
            { subject: 'Anglais', code: 'AN' },
          ],
        },
        { courses: [] },
        { courses: [{ subject: 'EPS', code: 'EP', variant: 'cancelled' }] },
      ],
    },
  ];
}

const LINE_STYLE = `
  .ae-overview__line { display: grid; grid-auto-flow: row dense;
    grid-template-columns: repeat(240, minmax(0, 1fr)); }`;

describe('reading a timetable', () => {
  let fixture: ComponentFixture<Host>;
  let page: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    page = fixture.nativeElement;
  });

  const textOf = (element: Element | null) =>
    element?.textContent?.replace(/\s+/g, ' ').trim();
  const lessonOf = (index: number) =>
    page.querySelectorAll('ae-schedule-week li')[index];

  it('writes the beginning and the end of each slot, once', () => {
    const labels = [...page.querySelectorAll('.ae-schedule__slot')].map(textOf);
    expect(labels).toEqual(['8 h 9 h', '9 h 15 10 h 15']);
    expect(
      page.querySelector('.ae-timetable__gutter')?.getAttribute('aria-hidden'),
    ).toBe('true');
  });

  it('says the whole lesson, hours included', () => {
    expect(textOf(lessonOf(0))).toContain('De 8 h à 9 h');
    expect(textOf(lessonOf(0))).toContain('Français');
    expect(textOf(lessonOf(0))).toContain('Salle B204');
    expect(textOf(lessonOf(0))).toContain('En ce moment');
    expect(lessonOf(0).getAttribute('aria-current')).toBe('time');
  });

  it('writes a change with a word, in full when it is known', () => {
    expect(textOf(lessonOf(1))).toContain('Annulé');
    expect(lessonOf(1).querySelector('.ae-course--cancelled')).not.toBeNull();
    expect(textOf(lessonOf(2))).toContain('Remplacé par Enzo Rey');
  });

  it('puts the lessons under their day, and says where the school is closed', () => {
    const days = page.querySelectorAll('.ae-timetable__col');
    expect(days[0].querySelectorAll('li').length).toBe(2);
    expect(days[1].querySelectorAll('li').length).toBe(1);
    expect(textOf(days[1])).toContain('Pas de cours');
    expect(days[0].getAttribute('aria-current')).toBe('date');
  });

  it('writes each course of a week that nobody can press', () => {
    const table = page.querySelector('ae-overview-week')!;
    const days = [...table.querySelectorAll('th[scope=colgroup]')];
    expect(days.map((day) => day.getAttribute('colspan'))).toEqual(['2', '1']);
    const cells = table.querySelectorAll('tbody td');
    const codes = [...cells[0].querySelectorAll('.ae-course__subject')];
    expect(codes.map(textOf)).toEqual(['FR', 'AN']);
    expect(cells[0].querySelector('[title]')?.getAttribute('title')).toBe(
      'Français, B204. Anglais',
    );
    expect(cells[2].querySelector('[title]')?.getAttribute('title')).toBe(
      'EPS, annulé',
    );
  });

  it('places each course at its real time in its slot', () => {
    const shown = TestBed.createComponent(AeOverviewTable);
    const style = document.createElement('style');
    style.textContent = LINE_STYLE;
    shown.nativeElement.append(style);
    const courses = [
      { subject: 'Latin', to: 0.5 },
      { subject: 'Grec', from: 0.5 },
      { subject: 'EPS', from: 0.25, to: 0.75 },
    ];
    shown.componentRef.setInput('label', 'Lundi');
    shown.componentRef.setInput('rowLabel', 'Classe');
    shown.componentRef.setInput('hours', ['8 h']);
    shown.componentRef.setInput('rows', [
      { id: '1', label: '2de B', slots: [{ courses }] },
    ]);
    shown.detectChanges();
    const line = shown.nativeElement.querySelector('.ae-overview__line');
    const { left, width } = line.getBoundingClientRect();
    const [latin, greek, sport] = [...line.children].map((one) =>
      one.getBoundingClientRect(),
    );
    expect((latin.right - left) / width).toBeCloseTo(0.5, 1);
    expect((greek.left - left) / width).toBeCloseTo(0.5, 1);
    expect(greek.top).toBe(latin.top);
    expect((sport.left - left) / width).toBeCloseTo(0.25, 1);
    expect(sport.top).toBeGreaterThanOrEqual(latin.bottom);
  });

  it('shows each course of a week that follows another in the same slot', () => {
    const shown = TestBed.createComponent(AeOverviewWeek);
    shown.componentRef.setInput('label', 'Semaine');
    shown.componentRef.setInput('rowLabel', 'Classe');
    shown.componentRef.setInput('days', [{ label: 'Lundi', hours: ['8 h'] }]);
    const courses = [
      { subject: 'Grec', from: 0.5 },
      { subject: 'Latin', to: 0.5 },
      { subject: 'EPS', from: 0.75 },
    ];
    shown.componentRef.setInput('rows', [
      { id: '1', label: '2de B', slots: [{ courses }] },
    ]);
    shown.detectChanges();
    const cells = [
      ...shown.nativeElement.querySelectorAll('.ae-overview__cell'),
    ] as HTMLElement[];
    expect(cells.map(({ title }) => title)).toEqual(['Latin', 'Grec. EPS']);
    expect(cells.map(({ style }) => style.gridColumn)).toEqual([
      '1 / 121',
      '121 / 241',
    ]);
    expect(cells[1].querySelectorAll('ae-course').length).toBe(2);
  });

  it('opens a line by its name, without a stop on each course', () => {
    const table = page.querySelector('ae-overview-table')!;
    const buttons = table.querySelectorAll<HTMLElement>('tbody button');
    expect([...buttons].map(textOf)).toEqual(['2de B']);
    buttons[0].click();
    expect(fixture.componentInstance.opened).toBe('1');
  });

  it('prints words only, and writes a cancelled course in full', () => {
    const cells = page.querySelectorAll('ae-overview-sheet td');
    expect(textOf(cells[0])).toBe('Français B204 Anglais'.replace(' B', 'B'));
    expect(textOf(cells[2])).toBe('EPS ANNULÉ');
    expect(cells[2].querySelector('s')).not.toBeNull();
  });

  it('only takes a long and flat gesture for a swipe', () => {
    const zone = page.querySelector('#swipe')!;
    const swipe = (x: number, y = 0) => {
      const at = (type: string, clientX: number, clientY: number) =>
        zone.dispatchEvent(new PointerEvent(type, { clientX, clientY }));
      at('pointerdown', 200, 100);
      at('pointerup', 200 + x, 100 + y);
    };
    swipe(-90);
    swipe(90);
    swipe(30);
    swipe(90, 80);
    expect(fixture.componentInstance.moves).toEqual([1, -1]);
  });
});
